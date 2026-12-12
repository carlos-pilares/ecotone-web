/**
 * Recover New CRM `Raw_Enquiries` rows from the website `Raw_Leads` tab.
 *
 * Reads Raw_Leads (LEAD ID, DATE & TIME, RAW PAYLOAD and follow-up TRAVEL DATE / MESSAGE),
 * rebuilds each CRM row with the same mapping as the live route, skips enquiry IDs that already
 * exist in the CRM and appends only the missing ones. Touches Google Sheets only — never Resend,
 * Brevo or Make — and never writes to Raw_Leads.
 *
 * Uses the same header-anchored append helper as live ingestion (`appendCrmRawEnquiryRows`).
 *
 * Dry run (default):  npx tsx --env-file=.env.local scripts/crmBackfillFromRawLeads.ts
 * Apply:              npx tsx --env-file=.env.local scripts/crmBackfillFromRawLeads.ts --apply
 * Filters:            --since=2026-12-01   --lead=ECO-261211-ABCD
 */
import { google } from 'googleapis'

import {
  CRM_RAW_ENQUIRIES_HEADERS,
  DEFAULT_CRM_SHEET_TAB,
  appendCrmRawEnquiryRows,
  buildCrmRawEnquiryRecord,
  crmFieldsForFixedTravelDate,
  crmFieldsForOtherDates,
  crmRecordToRow,
  type CrmCellValue,
  type CrmSheetValuesApi,
  validateCrmHeaderRow,
} from '../lib/crmRawEnquiries'
import {
  columnLetter,
  findHeaderColumnIndex,
  quoteSheetTabForA1,
  resolveNormalizedSheetTabName,
} from '../lib/enquiryGoogleSheets'
import { parseEnquiryPayload } from '../lib/enquiryPayload'
import { normalizeEnquiryToLead } from '../lib/normalizedLead'

const APPEND_CHUNK = 200
const CHUNK_TIMEOUT_MS = 60_000

function arg(name: string): string | undefined {
  const prefix = `--${name}=`
  return process.argv.find((a) => a.startsWith(prefix))?.slice(prefix.length)
}

function requireEnv(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(`Missing ${name}`)
  return value
}

function toIso(cell: string): string {
  const parsed = new Date(cell)
  return Number.isNaN(parsed.getTime()) ? cell : parsed.toISOString()
}

function deadlineFrom(timeoutMs: number) {
  const endsAt = Date.now() + timeoutMs
  return {
    remaining: () => Math.max(1, endsAt - Date.now()),
    race<T>(promise: Promise<T>): Promise<T> {
      let timer: ReturnType<typeof setTimeout> | undefined
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('crm_timeout')), Math.max(1, endsAt - Date.now()))
      })
      return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
    },
  }
}

async function main() {
  const apply = process.argv.includes('--apply')
  const since = arg('since')
  const onlyLead = arg('lead')?.trim()

  const auth = new google.auth.JWT({
    email: requireEnv('GOOGLE_SERVICE_ACCOUNT_EMAIL'),
    key: requireEnv('GOOGLE_PRIVATE_KEY').replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  const values = google.sheets({ version: 'v4', auth }).spreadsheets.values
  const api: CrmSheetValuesApi = {
    get: async (params, options) => values.get(params, options),
    append: async (params, options) => values.append(params, options),
    batchUpdate: async (params, options) => values.batchUpdate(params, options),
  }

  const sourceId = requireEnv('GOOGLE_SPREADSHEET_ID')
  const sourceTab = resolveNormalizedSheetTabName()
  const crmId = requireEnv('CRM_SPREADSHEET_ID')
  const crmTab = process.env.CRM_SHEET_TAB?.trim() || DEFAULT_CRM_SHEET_TAB
  const crmLast = columnLetter(CRM_RAW_ENQUIRIES_HEADERS.length)

  const crmHeader = await values.get({
    spreadsheetId: crmId,
    range: `${quoteSheetTabForA1(crmTab)}!A1:${crmLast}1`,
  })
  const headerCheck = validateCrmHeaderRow(crmHeader.data.values?.[0])
  if (!headerCheck.ok) {
    throw new Error(
      `CRM header mismatch at ${headerCheck.column}: expected ${JSON.stringify(headerCheck.expected)}, found ${JSON.stringify(headerCheck.found)}`,
    )
  }
  const crmIds = await values.get({ spreadsheetId: crmId, range: `${quoteSheetTabForA1(crmTab)}!A:A` })
  const existing = new Set((crmIds.data.values ?? []).slice(1).map((r) => String(r?.[0] ?? '').trim()))

  const source = await values.get({
    spreadsheetId: sourceId,
    range: `${quoteSheetTabForA1(sourceTab)}!A:Z`,
    valueRenderOption: 'FORMATTED_VALUE',
  })
  const [headerRow, ...rows] = (source.data.values ?? []) as string[][]
  const col = (name: string) => {
    const i = findHeaderColumnIndex(headerRow, name)
    if (i < 0) throw new Error(`Raw_Leads is missing column ${JSON.stringify(name)}`)
    return i
  }
  const idCol = col('LEAD ID')
  const dateCol = col('DATE & TIME')
  const rawCol = col('RAW PAYLOAD')
  const travelCol = col('TRAVEL DATE')
  const messageCol = col('MESSAGE / NOTE')

  const toAppend: CrmCellValue[][] = []
  const report = { scanned: 0, alreadyInCrm: 0, unparseable: [] as string[], filtered: 0 }

  for (const row of rows) {
    const leadId = String(row[idCol] ?? '').trim()
    if (!leadId) continue
    report.scanned++
    if (onlyLead && leadId !== onlyLead) {
      report.filtered++
      continue
    }
    const receivedAt = toIso(String(row[dateCol] ?? '').trim())
    if (since && receivedAt.slice(0, 10) < since) {
      report.filtered++
      continue
    }
    if (existing.has(leadId)) {
      report.alreadyInCrm++
      continue
    }

    let payload = null
    try {
      payload = parseEnquiryPayload(JSON.parse(String(row[rawCol] ?? '')))
    } catch {
      payload = null
    }
    if (!payload) {
      report.unparseable.push(leadId)
      continue
    }

    const lead = normalizeEnquiryToLead(payload, { leadId, dateTimeIso: receivedAt })
    const record = buildCrmRawEnquiryRecord(payload, lead)

    // Re-apply follow-up updates recorded in Raw_Leads after submission (volunteer flows only).
    if (payload.kind === 'manu_conservation_volunteer') {
      const travelDate = String(row[travelCol] ?? '').trim()
      if (travelDate) {
        const fixed = crmFieldsForFixedTravelDate(travelDate)
        Object.assign(
          record,
          fixed ?? crmFieldsForOtherDates(travelDate, String(row[messageCol] ?? '')),
        )
      }
    }

    existing.add(leadId)
    toAppend.push(crmRecordToRow(record))
  }

  console.log(
    JSON.stringify(
      {
        mode: apply ? 'apply' : 'dry-run',
        sourceTab,
        crmTab,
        scanned: report.scanned,
        filtered: report.filtered,
        alreadyInCrm: report.alreadyInCrm,
        unparseable: report.unparseable,
        toAppend: toAppend.map((r) => r[0]),
      },
      null,
      2,
    ),
  )

  if (!apply || toAppend.length === 0) return

  let appended = 0
  for (let i = 0; i < toAppend.length; i += APPEND_CHUNK) {
    const chunk = toAppend.slice(i, i + APPEND_CHUNK)
    const verifyIds = chunk.map((r) => String(r[0] ?? '').trim())
    const result = await appendCrmRawEnquiryRows(
      api,
      crmId,
      crmTab,
      chunk,
      deadlineFrom(CHUNK_TIMEOUT_MS),
      { verifyEnquiryIds: verifyIds },
    )
    if (result.status !== 'appended') {
      throw new Error(
        `CRM backfill ${result.status}: ${result.detail} tableRange=${JSON.stringify(result.tableRange)} updatedRange=${JSON.stringify(result.updatedRange)}`,
      )
    }
    console.log(
      `[crm/backfill] appended chunk rows=${chunk.length} startRow=${result.rowNumber} tableRange=${JSON.stringify(result.tableRange)} updatedRange=${JSON.stringify(result.updatedRange)}`,
    )
    appended += chunk.length
  }
  console.log(`Appended ${appended} row(s) to ${crmTab}.`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
