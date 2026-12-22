/**
 * Phase A validation against an isolated Google spreadsheet.
 * Never writes the production website or CRM spreadsheets.
 * Never enables destinations or CRM ingest.
 *
 * The website service account can edit existing sheets but cannot create one.
 * This script therefore creates the isolated spreadsheet with local user ADC,
 * then runs the outbox against that file only.
 *
 * Run: npx tsx --env-file=.env.local scripts/validateEnquiryEventsIsolated.ts
 */
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { GoogleAuth } from 'google-auth-library'
import { google } from 'googleapis'

import { CRM_RAW_ENQUIRIES_HEADERS } from '../lib/crmRawEnquiries'
import {
  ENQUIRY_EVENT_HEADERS,
  acknowledgeEnquiryEventSafely,
  canTriggerCrmProcessing,
  createEnquiryEventSheetsClient,
  evaluateCrmProcessingReadiness,
  recoverMissingEnquiryCreatedEvents,
  recoverMissingEnquiryCreatedEventsSafely,
  registerEnquiryCreatedEvent,
  resolveEnquiryEventConfig,
  type EnquiryEventEnv,
  type EnquiryEventSheetApi,
} from '../lib/enquiryEvents'
import type { EnquiryPayload } from '../lib/enquiryPayload'
import { normalizeEnquiryToLead } from '../lib/normalizedLead'

const TITLE = 'Ecotone Enquiry Events Phase A Isolated Test'
const ID_FILE = join(tmpdir(), 'ecotone-enquiry-events-phase-a-spreadsheet-id.txt')
const GO_LIVE = '2026-12-22T08:00:00.000Z'
const HISTORICAL = '2026-12-21T12:00:00.000Z'
const CURRENT = '2026-12-22T09:30:00.000Z'
const TIMEOUT_MS = 30_000

type Check = { name: string; ok: boolean; detail: string }

function requireEnv(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(`Missing ${name}`)
  return value
}

function payload(email: string): EnquiryPayload {
  return {
    kind: 'plan_journey',
    fullName: 'Phase A Test',
    travellerType: 'couple',
    travellerTypeTitle: 'Couple',
    season: 'dry',
    seasonLine: 'Dry season',
    partySize: 2,
    contactChannel: 'email',
    email,
    emailMessage: 'Isolated Phase A validation',
    pageUrl: 'https://www.ecotone.eco/',
  }
}

function leadRow(leadId: string, email: string, dateTimeIso: string): string[] {
  const lead = normalizeEnquiryToLead(payload(email), { dateTimeIso, leadId })
  return [
    lead.dateTimeIso,
    lead.leadId,
    lead.typeOfLead,
    lead.acquisitionChannel,
    lead.conversationChannel,
    lead.campaignName,
    lead.experienceName,
    lead.landingPage,
    lead.fullName,
    lead.firstName,
    lead.email,
    lead.phoneNumber,
    lead.travellerType,
    lead.seasonPeriod,
    lead.travelDate,
    lead.partySize,
    lead.duration,
    lead.price,
    lead.messageNote,
    lead.rawPayload,
  ]
}

function createUserAuth() {
  return new GoogleAuth({
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
}

function createUserSheetsClient(): EnquiryEventSheetApi {
  let cached: EnquiryEventSheetApi | null = null
  const ready = (async () => {
    const auth = createUserAuth()
    const sheets = google.sheets({ version: 'v4', auth })
    cached = {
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
        const delayMs = Number(process.env.PHASE_A_APPEND_DELAY_MS || '0')
        if (Number.isFinite(delayMs) && delayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, delayMs))
        }
        await sheets.spreadsheets.values.append({
          spreadsheetId,
          range,
          valueInputOption: 'USER_ENTERED',
          insertDataOption: 'INSERT_ROWS',
          requestBody: { values },
        })
      },
    }
    return cached
  })()

  const api: EnquiryEventSheetApi = {
    async getSpreadsheetTitles(spreadsheetId) {
      return (cached ?? (await ready)).getSpreadsheetTitles(spreadsheetId)
    },
    async addSheet(spreadsheetId, title) {
      return (cached ?? (await ready)).addSheet(spreadsheetId, title)
    },
    async getValues(spreadsheetId, range) {
      return (cached ?? (await ready)).getValues(spreadsheetId, range)
    },
    async updateValues(spreadsheetId, range, values) {
      return (cached ?? (await ready)).updateValues(spreadsheetId, range, values)
    },
    async appendValues(spreadsheetId, range, values) {
      return (cached ?? (await ready)).appendValues(spreadsheetId, range, values)
    },
  }
  return api
}

function assertNotProduction(spreadsheetId: string, productionIds: Set<string>) {
  if (productionIds.has(spreadsheetId)) {
    throw new Error('Refusing to use a production spreadsheet ID for isolated validation')
  }
}

async function ensureIsolatedSpreadsheet(productionIds: Set<string>): Promise<string> {
  const auth = createUserAuth()
  const sheets = google.sheets({ version: 'v4', auth })
  const existing = (() => {
    try {
      return readFileSync(ID_FILE, 'utf8').trim()
    } catch {
      return ''
    }
  })()

  if (existing) {
    assertNotProduction(existing, productionIds)
    try {
      await sheets.spreadsheets.get({ spreadsheetId: existing, fields: 'spreadsheetId,properties.title' })
      return existing
    } catch {
      // Recreate below if the previous isolated file is gone.
    }
  }

  const created = await sheets.spreadsheets.create({
    requestBody: {
      properties: { title: TITLE },
      sheets: [
        { properties: { title: 'Raw_Leads' } },
        { properties: { title: 'Enquiry_Events' } },
        { properties: { title: 'Raw_Enquiries' } },
      ],
    },
  })
  const spreadsheetId = created.data.spreadsheetId?.trim()
  if (!spreadsheetId) throw new Error('Isolated spreadsheet create returned no ID')
  assertNotProduction(spreadsheetId, productionIds)
  mkdirSync(tmpdir(), { recursive: true })
  writeFileSync(ID_FILE, spreadsheetId)
  return spreadsheetId
}

async function resetIsolatedSpreadsheet(spreadsheetId: string) {
  const auth = createUserAuth()
  const sheets = google.sheets({ version: 'v4', auth })
  const meta = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: 'sheets.properties.title',
  })
  const titles = new Set(
    (meta.data.sheets ?? []).map((sheet) => sheet.properties?.title?.trim() ?? '').filter(Boolean),
  )
  for (const title of ['Raw_Leads', 'Enquiry_Events', 'Raw_Enquiries']) {
    if (!titles.has(title)) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: { requests: [{ addSheet: { properties: { title } } }] },
      })
    }
  }
  await sheets.spreadsheets.values.clear({ spreadsheetId, range: 'Raw_Leads!A:T' })
  await sheets.spreadsheets.values.clear({ spreadsheetId, range: 'Enquiry_Events!A:T' })
  await sheets.spreadsheets.values.clear({ spreadsheetId, range: 'Raw_Enquiries!A:AG' })
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Raw_Leads!A1:T1',
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[
        'DATE & TIME',
        'LEAD ID',
        'TYPE OF LEAD',
        'ACQUISITION CHANNEL',
        'CONVERSATION CHANNEL',
        'CAMPAIGN NAME',
        'EXPERIENCE NAME',
        'LANDING PAGE',
        'FULL NAME',
        'FIRST NAME',
        'EMAIL',
        'PHONE NUMBER',
        'TRAVELLER TYPE',
        'SEASON PERIOD',
        'TRAVEL DATE',
        'PARTY SIZE',
        'DURATION',
        'PRICE',
        'MESSAGE / NOTE',
        'RAW PAYLOAD',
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

function isolatedEnv(spreadsheetId: string): EnquiryEventEnv {
  return {
    ENQUIRY_EVENTS_ENABLED: 'true',
    GOOGLE_SPREADSHEET_ID: spreadsheetId,
    GOOGLE_SERVICE_ACCOUNT_EMAIL: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    GOOGLE_PRIVATE_KEY: process.env.GOOGLE_PRIVATE_KEY,
    ENQUIRY_EVENTS_SHEET_TAB: 'Enquiry_Events',
    ENQUIRY_EVENTS_GO_LIVE_AT: GO_LIVE,
    CRM_SPREADSHEET_ID: spreadsheetId,
    CRM_SHEET_TAB: 'Raw_Enquiries',
    CRM_INGESTION_ENABLED: 'false',
    ENQUIRY_EVENT_DESTINATIONS: '',
  }
}

async function readEvents(spreadsheetId: string): Promise<string[][]> {
  const auth = createUserAuth()
  const sheets = google.sheets({ version: 'v4', auth })
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Enquiry_Events!A:T',
  })
  return (res.data.values ?? []) as string[][]
}

function canonicalCount(rows: string[][], eventId: string): number {
  return rows.filter(
    (row, index) => index > 0 && (row[0] ?? '') === eventId && (row[13] ?? '') !== 'duplicate',
  ).length
}

async function appendLead(spreadsheetId: string, row: string[]) {
  const auth = createUserAuth()
  const sheets = google.sheets({ version: 'v4', auth })
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'Raw_Leads!A:T',
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  })
}

async function appendCrmMirror(spreadsheetId: string, enquiryId: string) {
  const auth = createUserAuth()
  const sheets = google.sheets({ version: 'v4', auth })
  const row = Array.from({ length: CRM_RAW_ENQUIRIES_HEADERS.length }, () => '')
  row[0] = enquiryId
  row[5] = 'phase-a@example.com'
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'Raw_Enquiries!A:AG',
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  })
}

function runWorker(args: string[], env: NodeJS.ProcessEnv): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn('npx', ['tsx', 'scripts/validateEnquiryEventsIsolated.ts', ...args], {
      cwd: process.cwd(),
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (chunk) => {
      stdout += String(chunk)
    })
    child.stderr.on('data', (chunk) => {
      stderr += String(chunk)
    })
    child.on('error', reject)
    child.on('close', (code) => resolve({ code: code ?? 1, stdout, stderr }))
  })
}

async function workerMain(argv: string[]) {
  const mode = argv[1]
  const spreadsheetId = argv[2] ?? ''
  const leadId = argv[3] ?? ''
  const productionIds = new Set(
    [process.env.PRODUCTION_WEBSITE_SPREADSHEET_ID, process.env.PRODUCTION_CRM_SPREADSHEET_ID]
      .map((value) => value?.trim())
      .filter((value): value is string => Boolean(value)),
  )
  assertNotProduction(spreadsheetId, productionIds)
  const env = isolatedEnv(spreadsheetId)
  const sheets = createUserSheetsClient()
  const startAt = Number(process.env.PHASE_A_RACE_START_AT || '0')
  if (Number.isFinite(startAt) && startAt > Date.now()) {
    await new Promise((resolve) => setTimeout(resolve, startAt - Date.now()))
  }
  if (mode === 'register') {
    const enquiryPayload = payload('race@example.com')
    const lead = normalizeEnquiryToLead(enquiryPayload, { dateTimeIso: CURRENT, leadId })
    const result = await registerEnquiryCreatedEvent({
      payload: enquiryPayload,
      lead,
      env,
      sheets,
      nowIso: CURRENT,
    })
    console.log(JSON.stringify(result))
    return
  }
  if (mode === 'recover') {
    const result = await recoverMissingEnquiryCreatedEvents({ env, sheets, nowIso: CURRENT })
    console.log(JSON.stringify(result))
    return
  }
  throw new Error(`Unknown worker mode ${mode}`)
}

async function confirmProductionUntouched(productionWebsiteId: string, productionCrmId: string) {
  const sheets = createEnquiryEventSheetsClient(process.env)
  const websiteTitles = await sheets.getSpreadsheetTitles(productionWebsiteId)
  const crmTitles = productionCrmId ? await sheets.getSpreadsheetTitles(productionCrmId) : []
  return {
    websiteHasPhaseATestTab: websiteTitles.includes('Enquiry_Events_PhaseA_Test'),
    crmHasPhaseATestTab: crmTitles.includes('Enquiry_Events_PhaseA_Test'),
    websiteHasIsolatedTitle: websiteTitles.includes(TITLE),
  }
}

async function main() {
  const productionWebsiteId = requireEnv('GOOGLE_SPREADSHEET_ID')
  const productionCrmId = process.env.CRM_SPREADSHEET_ID?.trim() || ''
  const productionIds = new Set([productionWebsiteId, productionCrmId].filter(Boolean))
  const checks: Check[] = []
  const sheets = createUserSheetsClient()

  const destinationsInProcess = (process.env.ENQUIRY_EVENT_DESTINATIONS ?? '').trim()
  const eventsEnabledInLocalEnv = process.env.ENQUIRY_EVENTS_ENABLED?.trim() === 'true'
  checks.push({
    name: 'local env keeps destinations unset',
    ok: destinationsInProcess === '',
    detail: destinationsInProcess ? 'ENQUIRY_EVENT_DESTINATIONS is set' : 'destinations unset',
  })
  checks.push({
    name: 'local env does not enable enquiry events for the website process',
    ok: !eventsEnabledInLocalEnv,
    detail: eventsEnabledInLocalEnv ? 'ENQUIRY_EVENTS_ENABLED=true in loaded env' : 'events remain off in .env.local',
  })

  const spreadsheetId = await ensureIsolatedSpreadsheet(productionIds)
  assertNotProduction(spreadsheetId, productionIds)
  await resetIsolatedSpreadsheet(spreadsheetId)
  const env = isolatedEnv(spreadsheetId)
  const config = resolveEnquiryEventConfig(env)
  checks.push({
    name: 'isolated config enables events and keeps destinations disabled',
    ok: config.enabled === true && config.enabled && config.destinationsEnabled === false,
    detail: config.enabled ? `destinationsEnabled=${String(config.destinationsEnabled)}` : config.reason,
  })

  await appendLead(spreadsheetId, leadRow('ECO-261221-HIST', 'old@example.com', HISTORICAL))
  await appendLead(spreadsheetId, leadRow('ECO-261222-NEW1', 'new1@example.com', CURRENT))
  const recovered = await recoverMissingEnquiryCreatedEvents({
    env,
    sheets,
    nowIso: CURRENT,
  })
  let eventRows = await readEvents(spreadsheetId)
  const recoveredIds = eventRows.slice(1).map((row) => row[0])
  checks.push({
    name: 'recovery skips historical leads before go-live',
    ok:
      recovered.status === 'recovered' &&
      recovered.registered === 1 &&
      recoveredIds.includes('enquiry.created:ECO-261222-NEW1') &&
      !recoveredIds.includes('enquiry.created:ECO-261221-HIST'),
    detail: JSON.stringify({ recovered, recoveredIds }),
  })

  const noGoLive = await recoverMissingEnquiryCreatedEvents({
    env: { ...env, ENQUIRY_EVENTS_GO_LIVE_AT: '' },
    sheets,
    nowIso: CURRENT,
  })
  checks.push({
    name: 'recovery refuses to run without go-live',
    ok: noGoLive.status === 'skipped' && noGoLive.reason === 'missing_go_live',
    detail: JSON.stringify(noGoLive),
  })

  await appendLead(spreadsheetId, leadRow('ECO-261222-RACE', 'race@example.com', CURRENT))
  const workerEnv = {
    ...process.env,
    PRODUCTION_WEBSITE_SPREADSHEET_ID: productionWebsiteId,
    PRODUCTION_CRM_SPREADSHEET_ID: productionCrmId,
    GOOGLE_SPREADSHEET_ID: spreadsheetId,
    CRM_SPREADSHEET_ID: spreadsheetId,
    CRM_INGESTION_ENABLED: 'false',
    ENQUIRY_EVENTS_ENABLED: 'true',
    ENQUIRY_EVENT_DESTINATIONS: '',
  }
  const [registerWorker, recoverWorker] = await Promise.all([
    runWorker(['--worker', 'register', spreadsheetId, 'ECO-261222-RACE'], workerEnv),
    runWorker(['--worker', 'recover', spreadsheetId, 'ECO-261222-RACE'], workerEnv),
  ])
  eventRows = await readEvents(spreadsheetId)
  checks.push({
    name: 'simultaneous registration and recovery create one canonical event',
    ok:
      registerWorker.code === 0 &&
      recoverWorker.code === 0 &&
      canonicalCount(eventRows, 'enquiry.created:ECO-261222-RACE') === 1,
    detail: JSON.stringify({
      register: registerWorker.stdout.trim() || registerWorker.stderr.trim(),
      recover: recoverWorker.stdout.trim() || recoverWorker.stderr.trim(),
      canonical: canonicalCount(eventRows, 'enquiry.created:ECO-261222-RACE'),
      matchingRows: eventRows.filter((row) => row[0] === 'enquiry.created:ECO-261222-RACE').length,
    }),
  })

  const currentPayload = payload('crm@example.com')
  const currentLead = normalizeEnquiryToLead(currentPayload, {
    dateTimeIso: CURRENT,
    leadId: 'ECO-261222-CRM1',
  })
  await appendLead(spreadsheetId, leadRow(currentLead.leadId, currentLead.email, CURRENT))
  await registerEnquiryCreatedEvent({
    payload: currentPayload,
    lead: currentLead,
    env,
    sheets,
    nowIso: CURRENT,
  })
  const beforeMirror = await evaluateCrmProcessingReadiness({
    enquiryId: currentLead.leadId,
    env,
    sheets,
    nowIso: CURRENT,
    timeoutMs: TIMEOUT_MS,
  })
  checks.push({
    name: 'CRM processing is blocked while the mirror is pending',
    ok: beforeMirror.crmMirrorStatus === 'pending' && beforeMirror.canTrigger === false,
    detail: JSON.stringify(beforeMirror),
  })

  await appendCrmMirror(spreadsheetId, currentLead.leadId)
  const afterMirror = await evaluateCrmProcessingReadiness({
    enquiryId: currentLead.leadId,
    env,
    sheets,
    nowIso: CURRENT,
    timeoutMs: TIMEOUT_MS,
  })
  eventRows = await readEvents(spreadsheetId)
  const crmEvent = eventRows.find((row) => row[0] === 'enquiry.created:ECO-261222-CRM1')
  checks.push({
    name: 'CRM mirror can become ready while destinations stay disabled',
    ok:
      afterMirror.crmMirrorStatus === 'ready' &&
      afterMirror.canTrigger === false &&
      afterMirror.reason === 'destinations_disabled' &&
      crmEvent?.[19] === 'ready' &&
      canTriggerCrmProcessing({ destinationsEnabled: false, crmMirrorStatus: 'ready' }) === false,
    detail: JSON.stringify({ afterMirror, crmMirrorStatus: crmEvent?.[19] ?? null }),
  })

  const ack = await acknowledgeEnquiryEventSafely({
    eventId: 'enquiry.created:ECO-261222-CRM1',
    destination: 'make_crm_v3',
    status: 'accepted',
    env,
    sheets,
    nowIso: CURRENT,
    timeoutMs: TIMEOUT_MS,
  })
  checks.push({
    name: 'acknowledgement can update an isolated outbox row',
    ok: ack.status === 'updated',
    detail: JSON.stringify(ack),
  })

  const recoverFailed = await recoverMissingEnquiryCreatedEventsSafely({
    env: { ...env, GOOGLE_PRIVATE_KEY: 'invalid-key' },
    timeoutMs: TIMEOUT_MS,
  })
  checks.push({
    name: 'recovery failure is reported under simulated credential failure',
    ok: recoverFailed.status === 'failed' || recoverFailed.status === 'timeout',
    detail: JSON.stringify(recoverFailed),
  })

  const ackFailed = await acknowledgeEnquiryEventSafely({
    eventId: 'enquiry.created:ECO-261222-CRM1',
    destination: 'make_crm_v3',
    status: 'processed',
    env: { ...env, GOOGLE_PRIVATE_KEY: 'invalid-key' },
    timeoutMs: TIMEOUT_MS,
  })
  eventRows = await readEvents(spreadsheetId)
  const afterFailedAck = eventRows.find((row) => row[0] === 'enquiry.created:ECO-261222-CRM1')
  checks.push({
    name: 'acknowledgement failure leaves the previous outbox state intact',
    ok: ackFailed.status === 'failed' && afterFailedAck?.[14] === 'accepted',
    detail: JSON.stringify({ ackFailed, dispatchStatus: afterFailedAck?.[14] ?? null }),
  })

  const recoverTimeout = await recoverMissingEnquiryCreatedEventsSafely({
    env,
    sheets,
    timeoutMs: 1,
  })
  checks.push({
    name: 'recovery timeout is reported without writing production sheets',
    ok: recoverTimeout.status === 'timeout',
    detail: JSON.stringify(recoverTimeout),
  })

  const production = await confirmProductionUntouched(productionWebsiteId, productionCrmId)
  checks.push({
    name: 'production website and CRM spreadsheets were not given Phase A test tabs',
    ok:
      production.websiteHasPhaseATestTab === false &&
      production.crmHasPhaseATestTab === false &&
      production.websiteHasIsolatedTitle === false,
    detail: JSON.stringify(production),
  })

  const failed = checks.filter((check) => !check.ok)
  console.log(
    JSON.stringify(
      {
        isolatedSpreadsheetId: spreadsheetId,
        productionWebsiteSpreadsheetUntouched: productionWebsiteId !== spreadsheetId,
        productionCrmSpreadsheetUntouched: !productionCrmId || productionCrmId !== spreadsheetId,
        destinationsEnabled: false,
        crmIngestEnabled: false,
        checks,
        passed: checks.length - failed.length,
        failed: failed.length,
      },
      null,
      2,
    ),
  )
  if (failed.length > 0) process.exit(1)
}

const argv = process.argv.slice(2)
if (argv[0] === '--worker') {
  workerMain(argv).catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
} else {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
}
