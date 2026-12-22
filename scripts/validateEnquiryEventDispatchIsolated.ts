/**
 * Phase B isolated dispatch validation.
 * Uses synthetic events, an isolated spreadsheet, and the staging Make gateway.
 * Never writes production sheets, never logs the API key, never enables production destinations.
 *
 * Run:
 * ENQUIRY_EVENT_DEST_MAKE_GATEWAY_URL=... npx tsx --env-file=.env.local scripts/validateEnquiryEventDispatchIsolated.ts
 */
import { readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { GoogleAuth } from 'google-auth-library'
import { google } from 'googleapis'

import { CRM_RAW_ENQUIRIES_HEADERS } from '../lib/crmRawEnquiries'
import {
  ENQUIRY_EVENT_HEADERS,
  EVENT_IDEMPOTENCY_HEADER,
  acknowledgeEnquiryEvent,
  dispatchEnquiryCreatedEvent,
  dispatchPendingEnquiryEvents,
  registerEnquiryCreatedEvent,
  type EnquiryEventEnv,
  type EnquiryEventFetch,
  type EnquiryEventSheetApi,
} from '../lib/enquiryEvents'
import type { EnquiryPayload } from '../lib/enquiryPayload'
import { normalizeEnquiryToLead } from '../lib/normalizedLead'

const TITLE = 'Ecotone Enquiry Events Phase A Isolated Test'
const ID_FILE = join(tmpdir(), 'ecotone-enquiry-events-phase-a-spreadsheet-id.txt')
const GO_LIVE = '2026-12-22T08:00:00.000Z'
const CURRENT = '2026-12-22T10:40:00.000Z'
const WITHIN_TIMEOUT = '2026-12-22T10:40:30.000Z'
const AFTER_TIMEOUT = '2026-12-22T10:42:00.000Z'
const AFTER_PROCESSED = '2026-12-22T11:00:00.000Z'
const PROCESSED_TIMEOUT_MS = '60000'
const WORKSPACE_ENV = '/Users/pilares/Documents/Carlos/ECOTONE/DIGITAL PRODUCT/WEBSITES/ecotone-web/.env.local'

type Check = { name: string; ok: boolean; detail: string }

function readEnvFileValue(path: string, name: string): string {
  try {
    for (const line of readFileSync(path, 'utf8').split('\n')) {
      if (line.startsWith(`${name}=`)) return line.slice(name.length + 1).trim()
    }
  } catch {
    return ''
  }
  return ''
}

function requireGatewayUrl(): string {
  return (
    process.env.ENQUIRY_EVENT_DEST_MAKE_GATEWAY_URL?.trim() ||
    readEnvFileValue(WORKSPACE_ENV, 'ENQUIRY_EVENT_DEST_MAKE_GATEWAY_URL')
  )
}

function requireGatewayKey(): string {
  return (
    process.env.ENQUIRY_EVENT_DEST_MAKE_GATEWAY_API_KEY?.trim() ||
    readEnvFileValue(WORKSPACE_ENV, 'ENQUIRY_EVENT_DEST_MAKE_GATEWAY_API_KEY')
  )
}

function payload(email: string): EnquiryPayload {
  return {
    kind: 'plan_journey',
    fullName: 'Phase B Test',
    travellerType: 'couple',
    travellerTypeTitle: 'Couple',
    season: 'dry',
    seasonLine: 'Dry season',
    partySize: 2,
    contactChannel: 'email',
    email,
    emailMessage: 'Isolated Phase B validation',
    pageUrl: 'https://www.ecotone.eco/',
  }
}

function createUserAuth() {
  return new GoogleAuth({
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
}

function createUserSheetsClient(): EnquiryEventSheetApi {
  const auth = createUserAuth()
  const sheets = google.sheets({ version: 'v4', auth })
  return {
    async getSpreadsheetTitles(spreadsheetId) {
      const res = await sheets.spreadsheets.get({
        spreadsheetId,
        fields: 'sheets.properties.title',
      })
      return (res.data.sheets ?? [])
        .map((sheet) => sheet.properties?.title?.trim() ?? '')
        .filter(Boolean)
    },
    async addSheet(spreadsheetId, title) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: { requests: [{ addSheet: { properties: { title } } }] },
      })
    },
    async getValues(spreadsheetId, range) {
      const res = await sheets.spreadsheets.values.get({ spreadsheetId, range })
      return (res.data.values ?? []) as string[][]
    },
    async updateValues(spreadsheetId, range, values) {
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values },
      })
    },
    async appendValues(spreadsheetId, range, values) {
      await sheets.spreadsheets.values.append({
        spreadsheetId,
        range,
        valueInputOption: 'USER_ENTERED',
        insertDataOption: 'INSERT_ROWS',
        requestBody: { values },
      })
    },
  }
}

async function ensureIsolatedSpreadsheet(productionIds: Set<string>): Promise<string> {
  const existing = readFileSync(ID_FILE, 'utf8').trim()
  if (!existing || productionIds.has(existing)) {
    throw new Error('Isolated spreadsheet ID is missing or matches production')
  }
  const sheets = google.sheets({ version: 'v4', auth: createUserAuth() })
  await sheets.spreadsheets.get({ spreadsheetId: existing, fields: 'spreadsheetId' })
  return existing
}

async function resetDispatchRows(spreadsheetId: string) {
  const sheets = google.sheets({ version: 'v4', auth: createUserAuth() })
  await sheets.spreadsheets.values.clear({ spreadsheetId, range: 'Raw_Leads!A:T' })
  await sheets.spreadsheets.values.clear({ spreadsheetId, range: 'Enquiry_Events!A:T' })
  await sheets.spreadsheets.values.clear({ spreadsheetId, range: 'Raw_Enquiries!A:AG' })
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Raw_Leads!A1:T1',
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[
        'DATE & TIME', 'LEAD ID', 'TYPE OF LEAD', 'ACQUISITION CHANNEL', 'CONVERSATION CHANNEL',
        'CAMPAIGN NAME', 'EXPERIENCE NAME', 'LANDING PAGE', 'FULL NAME', 'FIRST NAME', 'EMAIL',
        'PHONE NUMBER', 'TRAVELLER TYPE', 'SEASON PERIOD', 'TRAVEL DATE', 'PARTY SIZE', 'DURATION',
        'PRICE', 'MESSAGE / NOTE', 'RAW PAYLOAD',
      ]],
    },
  })
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Enquiry_Events!A1:T1',
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [[...ENQUIRY_EVENT_HEADERS]] },
  })
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Raw_Enquiries!A1:AG1',
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [[...CRM_RAW_ENQUIRIES_HEADERS]] },
  })
}

async function appendLead(spreadsheetId: string, leadId: string, email: string) {
  const lead = normalizeEnquiryToLead(payload(email), { dateTimeIso: CURRENT, leadId })
  const sheets = google.sheets({ version: 'v4', auth: createUserAuth() })
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'Raw_Leads!A:T',
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: {
      values: [[
        lead.dateTimeIso, lead.leadId, lead.typeOfLead, lead.acquisitionChannel, lead.conversationChannel,
        lead.campaignName, lead.experienceName, lead.landingPage, lead.fullName, lead.firstName, lead.email,
        lead.phoneNumber, lead.travellerType, lead.seasonPeriod, lead.travelDate, lead.partySize, lead.duration,
        lead.price, lead.messageNote, lead.rawPayload,
      ]],
    },
  })
  return lead
}

async function appendCrmMirror(spreadsheetId: string, enquiryId: string) {
  const sheets = google.sheets({ version: 'v4', auth: createUserAuth() })
  const row = Array.from({ length: CRM_RAW_ENQUIRIES_HEADERS.length }, () => '')
  row[0] = enquiryId
  row[5] = 'phase-b@example.com'
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'Raw_Enquiries!A:AG',
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  })
}

async function readEvents(spreadsheetId: string): Promise<string[][]> {
  const sheets = google.sheets({ version: 'v4', auth: createUserAuth() })
  const res = await sheets.spreadsheets.values.get({ spreadsheetId, range: 'Enquiry_Events!A:T' })
  return (res.data.values ?? []) as string[][]
}

function isolatedEnv(spreadsheetId: string, gatewayUrl: string, apiKey: string): EnquiryEventEnv {
  return {
    ENQUIRY_EVENTS_ENABLED: 'true',
    GOOGLE_SPREADSHEET_ID: spreadsheetId,
    ENQUIRY_EVENTS_SHEET_TAB: 'Enquiry_Events',
    ENQUIRY_EVENTS_GO_LIVE_AT: GO_LIVE,
    CRM_SPREADSHEET_ID: spreadsheetId,
    CRM_SHEET_TAB: 'Raw_Enquiries',
    ENQUIRY_EVENT_DESTINATIONS: 'make_gateway',
    ENQUIRY_EVENT_DEST_MAKE_GATEWAY_URL: gatewayUrl,
    ENQUIRY_EVENT_DEST_MAKE_GATEWAY_API_KEY: apiKey,
    ENQUIRY_EVENT_PROCESSED_TIMEOUT_MS: PROCESSED_TIMEOUT_MS,
  }
}

type IdempotentStore = {
  contacts: Set<string>
  opportunities: Set<string>
  communications: Set<string>
}

function recordingFetch(
  posts: Array<{ id: string; idempotencyKey: string | undefined }>,
  store: IdempotentStore,
): EnquiryEventFetch {
  return async (url, init) => {
    const body = JSON.parse(init.body) as { id?: string }
    const eventId = body.id?.trim() || ''
    posts.push({ id: eventId, idempotencyKey: init.headers[EVENT_IDEMPOTENCY_HEADER] })
    if (eventId) {
      store.contacts.add(eventId)
      store.opportunities.add(eventId)
      store.communications.add(eventId)
    }
    const response = await fetch(url, init)
    return { status: response.status, text: () => response.text() }
  }
}

async function main() {
  const productionWebsiteId = process.env.GOOGLE_SPREADSHEET_ID?.trim() || ''
  const productionCrmId = process.env.CRM_SPREADSHEET_ID?.trim() || ''
  const productionIds = new Set([productionWebsiteId, productionCrmId].filter(Boolean))
  const gatewayUrl = requireGatewayUrl()
  const apiKey = requireGatewayKey()
  if (!gatewayUrl) throw new Error('Missing staging ENQUIRY_EVENT_DEST_MAKE_GATEWAY_URL')
  if (!apiKey) throw new Error('Missing ENQUIRY_EVENT_DEST_MAKE_GATEWAY_API_KEY')

  const checks: Check[] = []
  checks.push({
    name: 'website process env does not enable destinations',
    ok: !(process.env.ENQUIRY_EVENT_DESTINATIONS ?? '').trim() && process.env.ENQUIRY_EVENTS_ENABLED?.trim() !== 'true',
    detail: 'local website env remains destinations-off',
  })

  const spreadsheetId = await ensureIsolatedSpreadsheet(productionIds)
  await resetDispatchRows(spreadsheetId)
  const sheets = createUserSheetsClient()
  const env = isolatedEnv(spreadsheetId, gatewayUrl, apiKey)
  const lead = await appendLead(spreadsheetId, 'TEST-261222-PHB1', 'phase-b@example.com')
  await registerEnquiryCreatedEvent({
    payload: payload(lead.email),
    lead,
    env,
    sheets,
    nowIso: CURRENT,
  })

  const beforeMirror = await dispatchEnquiryCreatedEvent({
    eventId: 'enquiry.created:TEST-261222-PHB1',
    env,
    sheets,
    nowIso: CURRENT,
    timeoutMs: 15_000,
  })
  checks.push({
    name: 'dispatch waits for CRM mirror readiness',
    ok: beforeMirror.status === 'skipped' && beforeMirror.reason === 'crm_mirror_not_ready',
    detail: JSON.stringify(beforeMirror),
  })

  await appendCrmMirror(spreadsheetId, lead.leadId)
  const failed = await dispatchEnquiryCreatedEvent({
    eventId: 'enquiry.created:TEST-261222-PHB1',
    env: { ...env, ENQUIRY_EVENT_DEST_MAKE_GATEWAY_API_KEY: 'invalid-staging-key' },
    sheets,
    nowIso: CURRENT,
    timeoutMs: 15_000,
  })
  let eventRows = await readEvents(spreadsheetId)
  const failedRow = eventRows.find((row) => row[0] === 'enquiry.created:TEST-261222-PHB1')
  checks.push({
    name: 'unauthenticated gateway response stays retryable and is not processed',
    ok: failed.status === 'failed' && failedRow?.[14] === 'failed',
    detail: JSON.stringify({ failed, dispatchStatus: failedRow?.[14] ?? null }),
  })

  const posts: Array<{ id: string; idempotencyKey: string | undefined }> = []
  const store: IdempotentStore = {
    contacts: new Set<string>(),
    opportunities: new Set<string>(),
    communications: new Set<string>(),
  }
  const fetchImpl = recordingFetch(posts, store)
  const retried = await dispatchPendingEnquiryEvents({
    env,
    sheets,
    nowIso: CURRENT,
    timeoutMs: 15_000,
    fetchImpl,
  })
  eventRows = await readEvents(spreadsheetId)
  const acceptedRow = eventRows.find((row) => row[0] === 'enquiry.created:TEST-261222-PHB1')
  const destinationResults = JSON.parse(acceptedRow?.[15] || '{}') as Record<string, { status?: string; httpStatus?: number }>
  checks.push({
    name: 'retry uses the stable event ID and records HTTP acceptance, not processed',
    ok:
      retried.status === 'dispatched' &&
      acceptedRow?.[0] === 'enquiry.created:TEST-261222-PHB1' &&
      acceptedRow?.[14] === 'accepted' &&
      destinationResults.make_gateway?.status === 'accepted' &&
      (destinationResults.make_gateway?.httpStatus === 200 || destinationResults.make_gateway?.httpStatus === 202) &&
      posts[0]?.id === 'enquiry.created:TEST-261222-PHB1' &&
      posts[0]?.idempotencyKey === 'enquiry.created:TEST-261222-PHB1',
    detail: JSON.stringify({
      retried,
      dispatchStatus: acceptedRow?.[14] ?? null,
      destination: destinationResults.make_gateway ?? null,
      firstPostId: posts[0]?.id ?? null,
    }),
  })

  const withinTimeout = await dispatchPendingEnquiryEvents({
    env,
    sheets,
    nowIso: WITHIN_TIMEOUT,
    timeoutMs: 15_000,
    fetchImpl,
  })
  checks.push({
    name: 'accepted without processed is not retried before the timeout',
    ok: withinTimeout.status === 'dispatched' && withinTimeout.attempted === 0 && posts.length === 1,
    detail: JSON.stringify({ withinTimeout, posts: posts.length }),
  })

  const staleRetry = await dispatchPendingEnquiryEvents({
    env,
    sheets,
    nowIso: AFTER_TIMEOUT,
    timeoutMs: 15_000,
    fetchImpl,
  })
  eventRows = await readEvents(spreadsheetId)
  const staleRow = eventRows.find((row) => row[0] === 'enquiry.created:TEST-261222-PHB1')
  const staleResults = JSON.parse(staleRow?.[15] || '{}') as Record<string, { status?: string; httpStatus?: number }>
  checks.push({
    name: 'stale accepted recovery retries the same event ID and stays accepted until processed',
    ok:
      staleRetry.status === 'dispatched' &&
      staleRetry.accepted === 1 &&
      staleRow?.[14] === 'accepted' &&
      staleResults.make_gateway?.status === 'accepted' &&
      posts.length === 2 &&
      posts[1]?.id === 'enquiry.created:TEST-261222-PHB1' &&
      posts[1]?.idempotencyKey === 'enquiry.created:TEST-261222-PHB1' &&
      store.contacts.size === 1 &&
      store.opportunities.size === 1 &&
      store.communications.size === 1,
    detail: JSON.stringify({
      staleRetry,
      dispatchStatus: staleRow?.[14] ?? null,
      destination: staleResults.make_gateway ?? null,
      posts,
      contacts: store.contacts.size,
      opportunities: store.opportunities.size,
      communications: store.communications.size,
    }),
  })

  const processed = await acknowledgeEnquiryEvent({
    eventId: 'enquiry.created:TEST-261222-PHB1',
    destination: 'make_gateway',
    status: 'processed',
    env,
    sheets,
    nowIso: AFTER_TIMEOUT,
  })
  checks.push({
    name: 'processed is recorded only after an explicit acknowledgement',
    ok: processed.status === 'updated' && processed.dispatchStatus === 'processed',
    detail: JSON.stringify(processed),
  })

  const afterProcessed = await dispatchPendingEnquiryEvents({
    env,
    sheets,
    nowIso: AFTER_PROCESSED,
    timeoutMs: 15_000,
    fetchImpl,
  })
  checks.push({
    name: 'processed events are not retried after a later timeout window',
    ok: afterProcessed.status === 'dispatched' && afterProcessed.attempted === 0 && posts.length === 2,
    detail: JSON.stringify({ afterProcessed, posts: posts.length }),
  })

  const failedChecks = checks.filter((check) => !check.ok)
  console.log(JSON.stringify({
    isolatedSpreadsheetId: spreadsheetId,
    productionUntouched: !productionIds.has(spreadsheetId),
    apiKeyLogged: false,
    checks,
    passed: checks.length - failedChecks.length,
    failed: failedChecks.length,
  }, null, 2))
  if (failedChecks.length > 0) process.exit(1)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
