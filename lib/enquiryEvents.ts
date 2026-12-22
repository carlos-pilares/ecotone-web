import { timingSafeEqual } from 'node:crypto'

import { google } from 'googleapis'

import { columnLetter, quoteSheetTabForA1, resolveNormalizedSheetTabName } from '@/lib/enquiryGoogleSheets'
import type { EnquiryPayload } from '@/lib/enquiryPayload'
import { isSyntheticCrmEnquiry } from '@/lib/crmRawEnquiries'
import type { NormalizedLead } from '@/lib/normalizedLead'

/**
 * Website-wide enquiry.created event registration and dispatch.
 * Registration is durable in a Google Sheet outbox and never changes the enquiry HTTP result.
 * Destinations stay off unless explicitly configured. Production destinations stay inactive.
 */

const LOG = '[enquiry/events]'

export const ENQUIRY_CREATED_EVENT_TYPE = 'enquiry.created'
export const ENQUIRY_EVENT_SCHEMA_VERSION = 1
export const DEFAULT_ENQUIRY_EVENTS_TAB = 'Enquiry_Events'
export const DEFAULT_EVENT_TIMEOUT_MS = 8_000
export const DEFAULT_DISPATCH_TIMEOUT_MS = 8_000
export const DEFAULT_RECOVERY_LIMIT = 25
export const DEFAULT_DISPATCH_RETRY_LIMIT = 25
export const DEFAULT_PROCESSED_TIMEOUT_MS = 15 * 60 * 1000
export const MAKE_GATEWAY_DESTINATION = 'make_gateway'
export const MAKE_GATEWAY_API_KEY_HEADER = 'x-make-apikey'
export const EVENT_IDEMPOTENCY_HEADER = 'Idempotency-Key'

export const ENQUIRY_EVENT_HEADERS = [
  'EVENT ID',
  'EVENT TYPE',
  'SCHEMA VERSION',
  'ENQUIRY ID',
  'CREATED AT',
  'KIND',
  'FLOW TYPE',
  'FORM SOURCE',
  'TYPE OF LEAD',
  'CAMPAIGN NAME',
  'LANDING PAGE',
  'CONVERSATION CHANNEL',
  'IS SYNTHETIC',
  'REGISTRATION STATUS',
  'DISPATCH STATUS',
  'DESTINATION RESULTS',
  'ATTEMPTS',
  'LAST ERROR',
  'UPDATED AT',
  'CRM MIRROR STATUS',
] as const

export const ENQUIRY_EVENT_COLUMN_COUNT = ENQUIRY_EVENT_HEADERS.length

export type EnquiryEventDispatchStatus =
  | 'disabled'
  | 'pending'
  | 'accepted'
  | 'processed'
  | 'failed'

export type EnquiryCreatedEvent = {
  specversion: '1.0'
  id: string
  type: typeof ENQUIRY_CREATED_EVENT_TYPE
  source: 'ecotone.website'
  time: string
  datacontenttype: 'application/json'
  data: {
    schemaVersion: typeof ENQUIRY_EVENT_SCHEMA_VERSION
    enquiryId: string
    kind: string
    flowType: string
    formSource: string
    typeOfLead: string
    campaignName: string
    landingPage: string
    conversationChannel: string
    acquisitionChannel: string
    isSynthetic: boolean
    persistedAt: string
  }
}

export type EnquiryEventEnv = Record<string, string | undefined>

export type EnquiryEventSheetApi = {
  getSpreadsheetTitles: (spreadsheetId: string) => Promise<string[]>
  addSheet: (spreadsheetId: string, title: string) => Promise<void>
  getValues: (spreadsheetId: string, range: string) => Promise<string[][]>
  updateValues: (spreadsheetId: string, range: string, values: string[][]) => Promise<void>
  appendValues: (spreadsheetId: string, range: string, values: string[][]) => Promise<void>
}

export type EnquiryEventDestination = {
  name: string
  url: string
  apiKey: string | null
  apiKeyHeader: string | null
}

export type EnquiryEventConfig =
  | { enabled: false; reason: string }
  | {
      enabled: true
      spreadsheetId: string
      eventsTab: string
      leadsTab: string
      destinationsEnabled: boolean
      destinations: EnquiryEventDestination[]
      allowLiveLeads: boolean
      processedTimeoutMs: number
      goLiveAt: string | null
      crmSpreadsheetId: string | null
      crmSheetTab: string
    }

export type RegisterOutcome =
  | { status: 'registered'; eventId: string }
  | { status: 'duplicate'; eventId: string }
  | { status: 'skipped'; reason: string }
  | { status: 'failed'; reason: string }
  | { status: 'timeout' }

export type RecoverOutcome =
  | { status: 'recovered'; registered: number; scanned: number }
  | { status: 'skipped'; reason: string }
  | { status: 'failed'; reason: string }
  | { status: 'timeout' }

export type AckOutcome =
  | { status: 'updated'; eventId: string; dispatchStatus: EnquiryEventDispatchStatus }
  | { status: 'not_found'; eventId: string }
  | { status: 'rejected'; reason: string }

export type DispatchOutcome =
  | { status: 'accepted'; eventId: string; destinations: string[] }
  | { status: 'skipped'; eventId: string; reason: string }
  | { status: 'failed'; eventId: string; reason: string }
  | { status: 'timeout'; eventId: string }

export type DispatchPendingOutcome =
  | { status: 'dispatched'; attempted: number; accepted: number; skipped: number; failed: number }
  | { status: 'skipped'; reason: string }
  | { status: 'failed'; reason: string }
  | { status: 'timeout' }

export type EnquiryEventFetch = (
  url: string,
  init: {
    method: string
    headers: Record<string, string>
    body: string
    signal?: AbortSignal
  },
) => Promise<{ status: number; text: () => Promise<string> }>

type SafeDeps = {
  env?: EnquiryEventEnv
  sheets?: EnquiryEventSheetApi
  timeoutMs?: number
  nowIso?: string
  fetchImpl?: EnquiryEventFetch
}

export function stableEnquiryEventId(
  enquiryId: string,
  eventType: string = ENQUIRY_CREATED_EVENT_TYPE,
): string {
  return `${eventType}:${enquiryId.trim()}`
}

export function resolveEnquiryEventConfig(env: EnquiryEventEnv = process.env): EnquiryEventConfig {
  if (env.ENQUIRY_EVENTS_ENABLED?.trim() !== 'true') {
    return { enabled: false, reason: 'not_enabled' }
  }
  const spreadsheetId = env.GOOGLE_SPREADSHEET_ID?.trim()
  if (!spreadsheetId) {
    return { enabled: false, reason: 'missing_spreadsheet_id' }
  }
  const destinations = resolveEnquiryEventDestinations(env)
  return {
    enabled: true,
    spreadsheetId,
    eventsTab: env.ENQUIRY_EVENTS_SHEET_TAB?.trim() || DEFAULT_ENQUIRY_EVENTS_TAB,
    leadsTab: resolveNormalizedSheetTabName(env),
    destinationsEnabled: destinations.length > 0,
    destinations,
    // Phase B local default: dispatch synthetic events only.
    allowLiveLeads: env.ENQUIRY_EVENT_ALLOW_LIVE_LEADS?.trim() === 'true',
    processedTimeoutMs: parseProcessedTimeoutMs(env.ENQUIRY_EVENT_PROCESSED_TIMEOUT_MS),
    goLiveAt: parseGoLiveAt(env.ENQUIRY_EVENTS_GO_LIVE_AT),
    crmSpreadsheetId: env.CRM_SPREADSHEET_ID?.trim() || null,
    crmSheetTab: env.CRM_SHEET_TAB?.trim() || 'Raw_Enquiries',
  }
}

export function destinationEnvSuffix(name: string): string {
  return name.replace(/[^A-Za-z0-9]+/g, '_').toUpperCase()
}

export function resolveEnquiryEventDestinations(env: EnquiryEventEnv): EnquiryEventDestination[] {
  const names = (env.ENQUIRY_EVENT_DESTINATIONS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
  if (names.length === 0) return []

  const destinations: EnquiryEventDestination[] = []
  for (const name of names) {
    const url = destinationUrl(env, name)
    if (!url) return []
    if (name === MAKE_GATEWAY_DESTINATION) {
      const apiKey = env.ENQUIRY_EVENT_DEST_MAKE_GATEWAY_API_KEY?.trim() || ''
      if (!apiKey) return []
      destinations.push({
        name,
        url,
        apiKey,
        apiKeyHeader: MAKE_GATEWAY_API_KEY_HEADER,
      })
      continue
    }
    destinations.push({ name, url, apiKey: null, apiKeyHeader: null })
  }
  return destinations
}

export function isAcceptedDestinationHttpStatus(status: number): boolean {
  // HTTP 200/202 mean the webhook accepted the event. They are not processed.
  return status === 200 || status === 202
}

export function parseProcessedTimeoutMs(raw: string | undefined): number {
  const value = Number(raw?.trim())
  return Number.isFinite(value) && value >= 0 ? value : DEFAULT_PROCESSED_TIMEOUT_MS
}

export function isAcceptedAwaitingProcessed(input: {
  dispatchStatus: string
  destinationStatus?: string
  updatedAt: string
  nowIso: string
  timeoutMs: number
}): boolean {
  const status = (input.destinationStatus || input.dispatchStatus).trim()
  if (status !== 'accepted') return false
  const updatedMs = Date.parse(input.updatedAt)
  const nowMs = Date.parse(input.nowIso)
  if (!Number.isFinite(updatedMs) || !Number.isFinite(nowMs)) return true
  return nowMs - updatedMs >= input.timeoutMs
}

export function parseGoLiveAt(raw: string | undefined): string | null {
  const value = raw?.trim()
  if (!value) return null
  const ms = Date.parse(value)
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null
}

export function isOnOrAfterGoLive(leadCreatedAt: string, goLiveAt: string): boolean {
  const leadMs = Date.parse(leadCreatedAt)
  const goLiveMs = Date.parse(goLiveAt)
  if (!Number.isFinite(leadMs) || !Number.isFinite(goLiveMs)) return false
  return leadMs >= goLiveMs
}

export function canTriggerCrmProcessing(input: {
  destinationsEnabled: boolean
  crmMirrorStatus: string
}): boolean {
  return input.destinationsEnabled && input.crmMirrorStatus.trim() === 'ready'
}

function destinationUrl(env: EnquiryEventEnv, name: string): string {
  const key = `ENQUIRY_EVENT_DEST_${destinationEnvSuffix(name)}_URL`
  return env[key]?.trim() ?? ''
}

export function enquiryEventsSecret(env: EnquiryEventEnv = process.env): string {
  return env.ENQUIRY_EVENTS_SECRET?.trim() || env.MAKE_LEAD_EMAIL_SECRET?.trim() || ''
}

export function secretsMatch(provided: string | null, expected: string): boolean {
  if (!provided || !expected) return false
  const a = Buffer.from(provided)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

function payloadKind(payload: EnquiryPayload): string {
  return payload.kind
}

function payloadFlowType(payload: EnquiryPayload): string {
  return 'flowType' in payload ? payload.flowType : ''
}

function payloadFormSource(payload: EnquiryPayload): string {
  return 'source' in payload ? payload.source.trim() : ''
}

export function buildEnquiryCreatedEvent(input: {
  payload: EnquiryPayload
  lead: NormalizedLead
}): EnquiryCreatedEvent {
  const enquiryId = input.lead.leadId
  return {
    specversion: '1.0',
    id: stableEnquiryEventId(enquiryId),
    type: ENQUIRY_CREATED_EVENT_TYPE,
    source: 'ecotone.website',
    time: input.lead.dateTimeIso,
    datacontenttype: 'application/json',
    data: {
      schemaVersion: ENQUIRY_EVENT_SCHEMA_VERSION,
      enquiryId,
      kind: payloadKind(input.payload),
      flowType: payloadFlowType(input.payload),
      formSource: payloadFormSource(input.payload),
      typeOfLead: input.lead.typeOfLead,
      campaignName: input.lead.campaignName,
      landingPage: input.lead.landingPage,
      conversationChannel: input.lead.conversationChannel,
      acquisitionChannel: input.lead.acquisitionChannel,
      isSynthetic: isSyntheticCrmEnquiry({ enquiryId, email: input.lead.email }),
      persistedAt: input.lead.dateTimeIso,
    },
  }
}

export function enquiryCreatedEventToRow(
  event: EnquiryCreatedEvent,
  options?: { destinationsEnabled?: boolean; nowIso?: string },
): string[] {
  const nowIso = options?.nowIso ?? event.time
  const destinationsEnabled = options?.destinationsEnabled === true
  return [
    event.id,
    event.type,
    String(event.data.schemaVersion),
    event.data.enquiryId,
    event.time,
    event.data.kind,
    event.data.flowType,
    event.data.formSource,
    event.data.typeOfLead,
    event.data.campaignName,
    event.data.landingPage,
    event.data.conversationChannel,
    event.data.isSynthetic ? 'true' : 'false',
    'registered',
    destinationsEnabled ? 'pending' : 'disabled',
    '{}',
    '0',
    '',
    nowIso,
    'pending',
  ]
}

function eventRange(tab: string): string {
  return `${quoteSheetTabForA1(tab)}!A:${columnLetter(ENQUIRY_EVENT_COLUMN_COUNT)}`
}

function eventHeaderRange(tab: string): string {
  return `${quoteSheetTabForA1(tab)}!A1:${columnLetter(ENQUIRY_EVENT_COLUMN_COUNT)}1`
}

function headerMatches(row: string[] | undefined): boolean {
  if (!row || row.length < ENQUIRY_EVENT_HEADERS.length) return false
  return ENQUIRY_EVENT_HEADERS.every((header, index) => (row[index] ?? '').trim() === header)
}

function findEventRowIndex(rows: string[][], eventId: string): number {
  const canonical = rows.findIndex(
    (row, index) =>
      index > 0 && (row[0] ?? '').trim() === eventId && (row[13] ?? '').trim() !== 'duplicate',
  )
  if (canonical !== -1) return canonical
  return rows.findIndex((row, index) => index > 0 && (row[0] ?? '').trim() === eventId)
}

function countCanonicalEvents(rows: string[][], eventId: string): number {
  return rows.filter(
    (row, index) =>
      index > 0 && (row[0] ?? '').trim() === eventId && (row[13] ?? '').trim() !== 'duplicate',
  ).length
}

const eventLocks = new Map<string, Promise<void>>()

async function withEventLock<T>(key: string, work: () => Promise<T>): Promise<T> {
  const previous = eventLocks.get(key) ?? Promise.resolve()
  let release: () => void = () => {}
  const current = new Promise<void>((resolve) => {
    release = resolve
  })
  const chained = previous.then(() => current).catch(() => current)
  eventLocks.set(key, chained)
  await previous.catch(() => {})
  try {
    return await work()
  } finally {
    release()
    if (eventLocks.get(key) === chained) eventLocks.delete(key)
  }
}

async function collapseDuplicateEventRows(
  sheets: EnquiryEventSheetApi,
  spreadsheetId: string,
  eventsTab: string,
  eventId: string,
  nowIso: string,
): Promise<number> {
  const rows = await readEventRows(sheets, spreadsheetId, eventsTab)
  const matches = rows
    .map((row, index) => ({ row, index }))
    .filter(({ row, index }) => index > 0 && (row[0] ?? '').trim() === eventId)
  if (matches.length <= 1) return matches.length

  for (const extra of matches.slice(1)) {
    const current = [...extra.row]
    while (current.length < ENQUIRY_EVENT_COLUMN_COUNT) current.push('')
    current[13] = 'duplicate'
    current[14] = 'disabled'
    current[18] = nowIso
    const sheetRow = extra.index + 1
    await sheets.updateValues(
      spreadsheetId,
      `${quoteSheetTabForA1(eventsTab)}!A${sheetRow}:${columnLetter(ENQUIRY_EVENT_COLUMN_COUNT)}${sheetRow}`,
      [current],
    )
  }
  console.info(`${LOG} collapsed duplicate eventId=${eventId} extras=${matches.length - 1}`)
  return 1
}

async function appendEventIfAbsent(
  sheets: EnquiryEventSheetApi,
  spreadsheetId: string,
  eventsTab: string,
  event: EnquiryCreatedEvent,
  destinationsEnabled: boolean,
  nowIso: string,
): Promise<'registered' | 'duplicate'> {
  return withEventLock(`${spreadsheetId}:${event.id}`, async () => {
    const rows = await readEventRows(sheets, spreadsheetId, eventsTab)
    if (findEventRowIndex(rows, event.id) !== -1) {
      await collapseDuplicateEventRows(sheets, spreadsheetId, eventsTab, event.id, nowIso)
      return 'duplicate'
    }
    await sheets.appendValues(spreadsheetId, eventRange(eventsTab), [
      enquiryCreatedEventToRow(event, { destinationsEnabled, nowIso }),
    ])
    await collapseDuplicateEventRows(sheets, spreadsheetId, eventsTab, event.id, nowIso)
    const afterRows = await readEventRows(sheets, spreadsheetId, eventsTab)
    const canonicalIndex = findEventRowIndex(afterRows, event.id)
    const lastIndex = afterRows.reduce(
      (found, row, index) => ((row[0] ?? '').trim() === event.id ? index : found),
      -1,
    )
    if (canonicalIndex < 1) return 'duplicate'
    if (lastIndex !== canonicalIndex && (afterRows[lastIndex]?.[13] ?? '').trim() === 'duplicate') {
      return 'duplicate'
    }
    return countCanonicalEvents(afterRows, event.id) === 1 ? 'registered' : 'duplicate'
  })
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new EnquiryEventTimeoutError()), timeoutMs)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}

export class EnquiryEventTimeoutError extends Error {
  constructor() {
    super('enquiry event timeout')
    this.name = 'EnquiryEventTimeoutError'
  }
}

function describeError(error: unknown): string {
  if (error instanceof Error) return error.message
  return String(error)
}

function getPrivateKey(env: EnquiryEventEnv): string {
  const key = env.GOOGLE_PRIVATE_KEY
  if (!key) throw new Error('Missing GOOGLE_PRIVATE_KEY')
  return key.replace(/\\n/g, '\n')
}

export function createEnquiryEventSheetsClient(env: EnquiryEventEnv = process.env): EnquiryEventSheetApi {
  const email = env.GOOGLE_SERVICE_ACCOUNT_EMAIL
  if (!email) throw new Error('Missing GOOGLE_SERVICE_ACCOUNT_EMAIL')
  const auth = new google.auth.JWT({
    email,
    key: getPrivateKey(env),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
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

async function ensureEventsTab(
  sheets: EnquiryEventSheetApi,
  spreadsheetId: string,
  eventsTab: string,
): Promise<void> {
  const titles = await sheets.getSpreadsheetTitles(spreadsheetId)
  if (!titles.includes(eventsTab)) {
    await sheets.addSheet(spreadsheetId, eventsTab)
    console.info(`${LOG} created outbox tab ${JSON.stringify(eventsTab)}`)
  }
  const headerRows = await sheets.getValues(spreadsheetId, eventHeaderRange(eventsTab))
  const first = headerRows[0]
  if (headerMatches(first)) return
  if (!first || first.every((cell) => !String(cell ?? '').trim())) {
    await sheets.updateValues(spreadsheetId, eventHeaderRange(eventsTab), [[...ENQUIRY_EVENT_HEADERS]])
    console.info(`${LOG} wrote outbox headers on tab ${JSON.stringify(eventsTab)}`)
    return
  }
  throw new Error(`outbox header mismatch on tab ${eventsTab}`)
}

async function readEventRows(
  sheets: EnquiryEventSheetApi,
  spreadsheetId: string,
  eventsTab: string,
): Promise<string[][]> {
  return sheets.getValues(spreadsheetId, eventRange(eventsTab))
}

export async function registerEnquiryCreatedEvent(
  input: { payload: EnquiryPayload; lead: NormalizedLead } & SafeDeps,
): Promise<RegisterOutcome> {
  const env = input.env ?? process.env
  const config = resolveEnquiryEventConfig(env)
  const event = buildEnquiryCreatedEvent({ payload: input.payload, lead: input.lead })
  if (!config.enabled) {
    console.info(`${LOG} register skipped reason=${config.reason} enquiryId=${event.data.enquiryId}`)
    return { status: 'skipped', reason: config.reason }
  }

  const sheets = input.sheets ?? createEnquiryEventSheetsClient(env)
  await ensureEventsTab(sheets, config.spreadsheetId, config.eventsTab)
  const nowIso = input.nowIso ?? new Date().toISOString()
  const writeStatus = await appendEventIfAbsent(
    sheets,
    config.spreadsheetId,
    config.eventsTab,
    event,
    config.destinationsEnabled,
    nowIso,
  )
  if (writeStatus === 'duplicate') {
    console.info(`${LOG} register duplicate eventId=${event.id} enquiryId=${event.data.enquiryId}`)
    return { status: 'duplicate', eventId: event.id }
  }

  console.info(
    `${LOG} register ok eventId=${event.id} enquiryId=${event.data.enquiryId} dispatch=${config.destinationsEnabled ? 'pending' : 'disabled'}`,
  )

  return { status: 'registered', eventId: event.id }
}

export async function registerEnquiryCreatedSafely(
  input: { payload: EnquiryPayload; lead: NormalizedLead } & SafeDeps,
): Promise<RegisterOutcome> {
  const enquiryId = input.lead.leadId
  try {
    return await withTimeout(
      registerEnquiryCreatedEvent(input),
      input.timeoutMs ?? DEFAULT_EVENT_TIMEOUT_MS,
    )
  } catch (error) {
    if (error instanceof EnquiryEventTimeoutError) {
      console.error(`${LOG} register timeout enquiryId=${enquiryId}`)
      return { status: 'timeout' }
    }
    const reason = describeError(error)
    console.error(`${LOG} register failed enquiryId=${enquiryId} reason=${reason}`)
    return { status: 'failed', reason }
  }
}

function parseLeadMetadata(rawPayload: string): { kind: string; flowType: string; formSource: string } {
  try {
    const parsed = JSON.parse(rawPayload) as { kind?: unknown; flowType?: unknown; source?: unknown }
    return {
      kind: typeof parsed.kind === 'string' ? parsed.kind : '',
      flowType: typeof parsed.flowType === 'string' ? parsed.flowType : '',
      formSource: typeof parsed.source === 'string' ? parsed.source : '',
    }
  } catch {
    return { kind: '', flowType: '', formSource: '' }
  }
}

export async function recoverMissingEnquiryCreatedEvents(
  input: { limit?: number } & SafeDeps,
): Promise<RecoverOutcome> {
  const env = input.env ?? process.env
  const config = resolveEnquiryEventConfig(env)
  if (!config.enabled) {
    console.info(`${LOG} recover skipped reason=${config.reason}`)
    return { status: 'skipped', reason: config.reason }
  }
  if (!config.goLiveAt) {
    console.info(`${LOG} recover skipped reason=missing_go_live`)
    return { status: 'skipped', reason: 'missing_go_live' }
  }

  const sheets = input.sheets ?? createEnquiryEventSheetsClient(env)
  await ensureEventsTab(sheets, config.spreadsheetId, config.eventsTab)
  const eventRows = await readEventRows(sheets, config.spreadsheetId, config.eventsTab)
  const knownEventIds = new Set(
    eventRows
      .slice(1)
      .filter((row) => (row[13] ?? '').trim() !== 'duplicate')
      .map((row) => (row[0] ?? '').trim())
      .filter(Boolean),
  )

  const leadRows = await sheets.getValues(
    config.spreadsheetId,
    `${quoteSheetTabForA1(config.leadsTab)}!A:T`,
  )
  const limit = input.limit ?? DEFAULT_RECOVERY_LIMIT
  let scanned = 0
  let registered = 0

  for (let i = leadRows.length - 1; i >= 1 && registered < limit; i--) {
    const row = leadRows[i] ?? []
    const enquiryId = (row[1] ?? '').trim()
    if (!enquiryId) continue
    const createdAt = (row[0] ?? '').trim()
    if (!createdAt || !isOnOrAfterGoLive(createdAt, config.goLiveAt)) continue
    scanned += 1
    const eventId = stableEnquiryEventId(enquiryId)
    if (knownEventIds.has(eventId)) continue

    const rawPayload = row[19] ?? ''
    const meta = parseLeadMetadata(rawPayload)
    const email = row[10] ?? ''
    const event: EnquiryCreatedEvent = {
      specversion: '1.0',
      id: eventId,
      type: ENQUIRY_CREATED_EVENT_TYPE,
      source: 'ecotone.website',
      time: createdAt,
      datacontenttype: 'application/json',
      data: {
        schemaVersion: ENQUIRY_EVENT_SCHEMA_VERSION,
        enquiryId,
        kind: meta.kind,
        flowType: meta.flowType,
        formSource: meta.formSource,
        typeOfLead: (row[2] ?? '').trim(),
        campaignName: (row[5] ?? '').trim(),
        landingPage: (row[7] ?? '').trim(),
        conversationChannel: (row[4] ?? '').trim(),
        acquisitionChannel: (row[3] ?? '').trim() || 'Web Form',
        isSynthetic: isSyntheticCrmEnquiry({ enquiryId, email }),
        persistedAt: createdAt,
      },
    }

    const writeStatus = await appendEventIfAbsent(
      sheets,
      config.spreadsheetId,
      config.eventsTab,
      event,
      config.destinationsEnabled,
      input.nowIso ?? new Date().toISOString(),
    )
    knownEventIds.add(eventId)
    if (writeStatus === 'registered') {
      registered += 1
      console.info(`${LOG} recover registered eventId=${eventId} enquiryId=${enquiryId}`)
    } else {
      console.info(`${LOG} recover duplicate eventId=${eventId} enquiryId=${enquiryId}`)
    }
  }

  console.info(`${LOG} recover complete scanned=${scanned} registered=${registered}`)
  return { status: 'recovered', registered, scanned }
}

export async function recoverMissingEnquiryCreatedEventsSafely(
  input: { limit?: number } & SafeDeps = {},
): Promise<RecoverOutcome> {
  try {
    return await withTimeout(
      recoverMissingEnquiryCreatedEvents(input),
      input.timeoutMs ?? DEFAULT_EVENT_TIMEOUT_MS,
    )
  } catch (error) {
    if (error instanceof EnquiryEventTimeoutError) {
      console.error(`${LOG} recover timeout`)
      return { status: 'timeout' }
    }
    const reason = describeError(error)
    console.error(`${LOG} recover failed reason=${reason}`)
    return { status: 'failed', reason }
  }
}

function parseDestinationResults(raw: string): Record<string, { status?: string; httpStatus?: number }> {
  try {
    const parsed = JSON.parse(raw || '{}') as Record<string, { status?: string; httpStatus?: number }>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function cellIsTrue(value: string | undefined): boolean {
  const normalized = (value ?? '').trim().toLowerCase()
  return normalized === 'true' || normalized === '1'
}

function destinationNeedsDispatch(
  status: string | undefined,
  updatedAt: string,
  nowIso: string,
  timeoutMs: number,
): boolean {
  if (status === 'processed') return false
  if (status === 'accepted') {
    return isAcceptedAwaitingProcessed({
      dispatchStatus: 'accepted',
      destinationStatus: status,
      updatedAt,
      nowIso,
      timeoutMs,
    })
  }
  return true
}

function defaultFetch(url: string, init: {
  method: string
  headers: Record<string, string>
  body: string
  signal?: AbortSignal
}): Promise<{ status: number; text: () => Promise<string> }> {
  return fetch(url, init)
}

function eventFromOutboxRow(row: string[], leadRow?: string[]): EnquiryCreatedEvent | null {
  const eventId = (row[0] ?? '').trim()
  const enquiryId = (row[3] ?? '').trim()
  if (!eventId || !enquiryId) return null
  const createdAt = (row[4] ?? '').trim()
  return {
    specversion: '1.0',
    id: eventId,
    type: ENQUIRY_CREATED_EVENT_TYPE,
    source: 'ecotone.website',
    time: createdAt,
    datacontenttype: 'application/json',
    data: {
      schemaVersion: ENQUIRY_EVENT_SCHEMA_VERSION,
      enquiryId,
      kind: (row[5] ?? '').trim(),
      flowType: (row[6] ?? '').trim(),
      formSource: (row[7] ?? '').trim(),
      typeOfLead: (row[8] ?? '').trim(),
      campaignName: (row[9] ?? '').trim(),
      landingPage: (row[10] ?? '').trim(),
      conversationChannel: (row[11] ?? '').trim(),
      acquisitionChannel: (leadRow?.[3] ?? '').trim() || 'Web Form',
      isSynthetic: cellIsTrue(row[12]),
      persistedAt: createdAt,
    },
  }
}

async function writeDispatchResult(
  sheets: EnquiryEventSheetApi,
  spreadsheetId: string,
  eventsTab: string,
  eventId: string,
  destination: string,
  result: { status: 'accepted' | 'failed'; httpStatus?: number; error?: string },
  destinationsEnabled: boolean,
  nowIso: string,
): Promise<EnquiryEventDispatchStatus> {
  const rows = await readEventRows(sheets, spreadsheetId, eventsTab)
  const rowIndex = findEventRowIndex(rows, eventId)
  if (rowIndex < 1) throw new Error('event_not_found')
  const current = [...(rows[rowIndex] ?? [])]
  while (current.length < ENQUIRY_EVENT_COLUMN_COUNT) current.push('')
  const results = parseDestinationResults(current[15] ?? '{}')
  const previous = results[destination]?.status
  if (previous === 'processed') {
    return (current[14] as EnquiryEventDispatchStatus) || 'processed'
  }
  results[destination] = {
    status: result.status,
    ...(result.httpStatus != null ? { httpStatus: result.httpStatus } : {}),
  }
  const dispatchStatus = rollupDispatchStatus(results, destinationsEnabled)
  current[14] = dispatchStatus
  current[15] = JSON.stringify(results)
  current[16] = String(Number(current[16] || '0') + (result.status === 'failed' ? 1 : 0))
  current[17] = result.status === 'failed' ? (result.error ?? 'destination_failed').slice(0, 180) : ''
  current[18] = nowIso
  const sheetRow = rowIndex + 1
  await sheets.updateValues(
    spreadsheetId,
    `${quoteSheetTabForA1(eventsTab)}!A${sheetRow}:${columnLetter(ENQUIRY_EVENT_COLUMN_COUNT)}${sheetRow}`,
    [current],
  )
  return dispatchStatus
}

async function postDestination(
  destination: EnquiryEventDestination,
  event: EnquiryCreatedEvent,
  fetchImpl: EnquiryEventFetch,
  timeoutMs: number,
): Promise<{ status: 'accepted' | 'failed'; httpStatus?: number; error?: string }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  }
  if (destination.apiKey && destination.apiKeyHeader) {
    headers[destination.apiKeyHeader] = destination.apiKey
  }
  headers[EVENT_IDEMPOTENCY_HEADER] = event.id
  try {
    const response = await withTimeout(
      fetchImpl(destination.url, {
        method: 'POST',
        headers,
        body: JSON.stringify(event),
        signal: AbortSignal.timeout(timeoutMs),
      }),
      timeoutMs,
    )
    if (isAcceptedDestinationHttpStatus(response.status)) {
      return { status: 'accepted', httpStatus: response.status }
    }
    return {
      status: 'failed',
      httpStatus: response.status,
      error: `http_${response.status}`,
    }
  } catch (error) {
    return { status: 'failed', error: describeError(error) }
  }
}

export async function dispatchEnquiryCreatedEvent(
  input: { eventId: string } & SafeDeps,
): Promise<DispatchOutcome> {
  const env = input.env ?? process.env
  const config = resolveEnquiryEventConfig(env)
  const eventId = input.eventId.trim()
  if (!config.enabled) return { status: 'skipped', eventId, reason: config.reason }
  if (!config.destinationsEnabled) return { status: 'skipped', eventId, reason: 'destinations_disabled' }

  const sheets = input.sheets ?? createEnquiryEventSheetsClient(env)
  await ensureEventsTab(sheets, config.spreadsheetId, config.eventsTab)
  let rows = await readEventRows(sheets, config.spreadsheetId, config.eventsTab)
  let rowIndex = findEventRowIndex(rows, eventId)
  if (rowIndex < 1) return { status: 'failed', eventId, reason: 'event_not_found' }

  let row = rows[rowIndex] ?? []
  if ((row[13] ?? '').trim() === 'duplicate') {
    return { status: 'skipped', eventId, reason: 'duplicate' }
  }

  const enquiryId = (row[3] ?? '').trim()
  const isSynthetic = cellIsTrue(row[12])
  if (!isSynthetic && !config.allowLiveLeads) {
    console.info(`${LOG} dispatch skipped eventId=${eventId} reason=synthetic_only`)
    return { status: 'skipped', eventId, reason: 'synthetic_only' }
  }

  const crmStatus = await refreshCrmMirrorStatus({
    enquiryId,
    env,
    sheets,
    nowIso: input.nowIso,
  })
  if (crmStatus !== 'ready') {
    console.info(`${LOG} dispatch skipped eventId=${eventId} reason=crm_mirror_not_ready`)
    return { status: 'skipped', eventId, reason: 'crm_mirror_not_ready' }
  }

  rows = await readEventRows(sheets, config.spreadsheetId, config.eventsTab)
  rowIndex = findEventRowIndex(rows, eventId)
  if (rowIndex < 1) return { status: 'failed', eventId, reason: 'event_not_found' }
  row = rows[rowIndex] ?? []
  if ((row[14] ?? '').trim() === 'processed') {
    return { status: 'skipped', eventId, reason: 'already_processed' }
  }

  const leadRows = await sheets.getValues(
    config.spreadsheetId,
    `${quoteSheetTabForA1(config.leadsTab)}!A:T`,
  )
  const leadRow = leadRows.find((lead, index) => index > 0 && (lead[1] ?? '').trim() === enquiryId)
  const event = eventFromOutboxRow(row, leadRow)
  if (!event) return { status: 'failed', eventId, reason: 'invalid_outbox_row' }

  const results = parseDestinationResults(row[15] ?? '{}')
  const nowIso = input.nowIso ?? new Date().toISOString()
  const pendingDestinations = config.destinations.filter((destination) =>
    destinationNeedsDispatch(
      results[destination.name]?.status,
      (row[18] ?? '').trim(),
      nowIso,
      config.processedTimeoutMs,
    ),
  )
  if (pendingDestinations.length === 0) {
    const waitingForProcessed = config.destinations.some(
      (destination) => results[destination.name]?.status === 'accepted',
    )
    return {
      status: 'skipped',
      eventId,
      reason: waitingForProcessed ? 'awaiting_processed' : 'already_processed',
    }
  }

  const fetchImpl = input.fetchImpl ?? defaultFetch
  const timeoutMs = input.timeoutMs ?? DEFAULT_DISPATCH_TIMEOUT_MS
  const accepted: string[] = []
  let lastError = ''

  for (const destination of pendingDestinations) {
    const posted = await postDestination(destination, event, fetchImpl, timeoutMs)
    await writeDispatchResult(
      sheets,
      config.spreadsheetId,
      config.eventsTab,
      eventId,
      destination.name,
      posted,
      true,
      nowIso,
    )
    if (posted.status === 'accepted') {
      accepted.push(destination.name)
      console.info(
        `${LOG} dispatch accepted eventId=${eventId} destination=${destination.name} httpStatus=${posted.httpStatus}`,
      )
    } else {
      lastError = posted.error ?? 'destination_failed'
      console.error(
        `${LOG} dispatch failed eventId=${eventId} destination=${destination.name} reason=${lastError}`,
      )
    }
  }

  if (accepted.length === pendingDestinations.length) {
    return { status: 'accepted', eventId, destinations: accepted }
  }
  return { status: 'failed', eventId, reason: lastError || 'destination_failed' }
}

export async function dispatchEnquiryCreatedEventSafely(
  input: { eventId: string } & SafeDeps,
): Promise<DispatchOutcome> {
  try {
    return await withTimeout(
      dispatchEnquiryCreatedEvent(input),
      input.timeoutMs ?? DEFAULT_DISPATCH_TIMEOUT_MS,
    )
  } catch (error) {
    if (error instanceof EnquiryEventTimeoutError) {
      console.error(`${LOG} dispatch timeout eventId=${input.eventId}`)
      return { status: 'timeout', eventId: input.eventId }
    }
    const reason = describeError(error)
    console.error(`${LOG} dispatch failed eventId=${input.eventId} reason=${reason}`)
    return { status: 'failed', eventId: input.eventId, reason }
  }
}

export async function dispatchPendingEnquiryEvents(
  input: { limit?: number } & SafeDeps = {},
): Promise<DispatchPendingOutcome> {
  const env = input.env ?? process.env
  const config = resolveEnquiryEventConfig(env)
  if (!config.enabled) return { status: 'skipped', reason: config.reason }
  if (!config.destinationsEnabled) return { status: 'skipped', reason: 'destinations_disabled' }

  const sheets = input.sheets ?? createEnquiryEventSheetsClient(env)
  await ensureEventsTab(sheets, config.spreadsheetId, config.eventsTab)
  const rows = await readEventRows(sheets, config.spreadsheetId, config.eventsTab)
  const limit = input.limit ?? DEFAULT_DISPATCH_RETRY_LIMIT
  let attempted = 0
  let accepted = 0
  let skipped = 0
  let failed = 0

  for (let i = rows.length - 1; i >= 1 && attempted < limit; i--) {
    const row = rows[i] ?? []
    const eventId = (row[0] ?? '').trim()
    if (!eventId || (row[13] ?? '').trim() === 'duplicate') continue
    const dispatchStatus = (row[14] ?? '').trim()
    if (dispatchStatus === 'disabled' || dispatchStatus === 'processed') continue
    if (
      dispatchStatus === 'accepted' &&
      !isAcceptedAwaitingProcessed({
        dispatchStatus,
        updatedAt: (row[18] ?? '').trim(),
        nowIso: input.nowIso ?? new Date().toISOString(),
        timeoutMs: config.processedTimeoutMs,
      })
    ) {
      continue
    }
    attempted += 1
    const outcome = await dispatchEnquiryCreatedEvent({
      eventId,
      env,
      sheets,
      fetchImpl: input.fetchImpl,
      timeoutMs: input.timeoutMs,
      nowIso: input.nowIso,
    })
    if (outcome.status === 'accepted') accepted += 1
    else if (outcome.status === 'skipped') skipped += 1
    else failed += 1
  }

  console.info(
    `${LOG} dispatch pending complete attempted=${attempted} accepted=${accepted} skipped=${skipped} failed=${failed}`,
  )
  return { status: 'dispatched', attempted, accepted, skipped, failed }
}

export async function dispatchPendingEnquiryEventsSafely(
  input: { limit?: number } & SafeDeps = {},
): Promise<DispatchPendingOutcome> {
  try {
    return await withTimeout(
      dispatchPendingEnquiryEvents(input),
      input.timeoutMs ?? DEFAULT_EVENT_TIMEOUT_MS * 2,
    )
  } catch (error) {
    if (error instanceof EnquiryEventTimeoutError) {
      console.error(`${LOG} dispatch pending timeout`)
      return { status: 'timeout' }
    }
    const reason = describeError(error)
    console.error(`${LOG} dispatch pending failed reason=${reason}`)
    return { status: 'failed', reason }
  }
}

function rollupDispatchStatus(
  results: Record<string, { status?: string }>,
  destinationsEnabled: boolean,
): EnquiryEventDispatchStatus {
  if (!destinationsEnabled) return 'disabled'
  const statuses = Object.values(results).map((entry) => entry.status)
  if (statuses.length === 0) return 'pending'
  if (statuses.some((status) => status === 'failed')) return 'failed'
  if (statuses.every((status) => status === 'processed')) return 'processed'
  if (statuses.some((status) => status === 'accepted' || status === 'processed')) return 'accepted'
  return 'pending'
}

export async function acknowledgeEnquiryEvent(
  input: {
    eventId: string
    destination: string
    status: 'accepted' | 'processed' | 'failed'
    error?: string
  } & SafeDeps,
): Promise<AckOutcome> {
  const env = input.env ?? process.env
  const config = resolveEnquiryEventConfig(env)
  if (!config.enabled) return { status: 'rejected', reason: config.reason }

  const eventId = input.eventId.trim()
  const destination = input.destination.trim()
  if (!eventId || !destination) return { status: 'rejected', reason: 'missing_fields' }
  if (!['accepted', 'processed', 'failed'].includes(input.status)) {
    return { status: 'rejected', reason: 'invalid_status' }
  }

  const sheets = input.sheets ?? createEnquiryEventSheetsClient(env)
  await ensureEventsTab(sheets, config.spreadsheetId, config.eventsTab)
  const rows = await readEventRows(sheets, config.spreadsheetId, config.eventsTab)
  const rowIndex = findEventRowIndex(rows, eventId)
  if (rowIndex < 1) return { status: 'not_found', eventId }

  const current = [...(rows[rowIndex] ?? [])]
  while (current.length < ENQUIRY_EVENT_COLUMN_COUNT) current.push('')
  const results = parseDestinationResults(current[15] ?? '{}')
  const previous = results[destination]?.status
  // processed is terminal; accepted must not overwrite processed.
  if (previous === 'processed' && input.status !== 'processed') {
    console.info(`${LOG} ack ignored eventId=${eventId} destination=${destination} kept=processed`)
    return { status: 'updated', eventId, dispatchStatus: (current[14] as EnquiryEventDispatchStatus) || 'processed' }
  }
  results[destination] = { status: input.status }
  const dispatchStatus = rollupDispatchStatus(results, true)
  current[14] = dispatchStatus
  current[15] = JSON.stringify(results)
  current[16] = String(Number(current[16] || '0') + (input.status === 'failed' ? 1 : 0))
  current[17] = input.status === 'failed' ? (input.error ?? 'destination_failed').slice(0, 180) : ''
  current[18] = input.nowIso ?? new Date().toISOString()

  const sheetRow = rowIndex + 1
  await sheets.updateValues(
    config.spreadsheetId,
    `${quoteSheetTabForA1(config.eventsTab)}!A${sheetRow}:${columnLetter(ENQUIRY_EVENT_COLUMN_COUNT)}${sheetRow}`,
    [current],
  )
  console.info(
    `${LOG} ack eventId=${eventId} destination=${destination} status=${input.status} dispatch=${dispatchStatus}`,
  )
  return { status: 'updated', eventId, dispatchStatus }
}

export type CrmProcessingReadiness = {
  crmMirrorStatus: 'ready' | 'pending' | 'skipped' | 'failed'
  destinationsEnabled: boolean
  canTrigger: boolean
  reason: string
}

export async function evaluateCrmProcessingReadiness(
  input: { enquiryId: string } & SafeDeps,
): Promise<CrmProcessingReadiness> {
  const env = input.env ?? process.env
  const config = resolveEnquiryEventConfig(env)
  const destinationsEnabled = config.enabled ? config.destinationsEnabled : false
  const crmMirrorStatus = await refreshCrmMirrorStatusSafely(input)
  if (!config.enabled) {
    return {
      crmMirrorStatus,
      destinationsEnabled: false,
      canTrigger: false,
      reason: config.reason,
    }
  }
  if (crmMirrorStatus !== 'ready') {
    return {
      crmMirrorStatus,
      destinationsEnabled,
      canTrigger: false,
      reason: 'crm_mirror_not_ready',
    }
  }
  if (!canTriggerCrmProcessing({ destinationsEnabled, crmMirrorStatus })) {
    return {
      crmMirrorStatus,
      destinationsEnabled,
      canTrigger: false,
      reason: destinationsEnabled ? 'crm_processing_blocked' : 'destinations_disabled',
    }
  }
  return {
    crmMirrorStatus,
    destinationsEnabled,
    canTrigger: true,
    reason: 'ready',
  }
}

export async function refreshCrmMirrorStatus(
  input: { enquiryId: string } & SafeDeps,
): Promise<'ready' | 'pending' | 'skipped'> {
  const env = input.env ?? process.env
  const config = resolveEnquiryEventConfig(env)
  if (!config.enabled) return 'skipped'
  if (!config.crmSpreadsheetId) {
    console.info(`${LOG} crm mirror skipped reason=missing_crm_spreadsheet enquiryId=${input.enquiryId}`)
    return 'pending'
  }

  const sheets = input.sheets ?? createEnquiryEventSheetsClient(env)
  const crmRows = await sheets.getValues(
    config.crmSpreadsheetId,
    `${quoteSheetTabForA1(config.crmSheetTab)}!A:A`,
  )
  const ready = crmRows.some((row, index) => index > 0 && (row[0] ?? '').trim() === input.enquiryId)
  const status = ready ? 'ready' : 'pending'

  await ensureEventsTab(sheets, config.spreadsheetId, config.eventsTab)
  const eventId = stableEnquiryEventId(input.enquiryId)
  const rows = await readEventRows(sheets, config.spreadsheetId, config.eventsTab)
  const rowIndex = findEventRowIndex(rows, eventId)
  if (rowIndex < 1) return status

  const current = [...(rows[rowIndex] ?? [])]
  while (current.length < ENQUIRY_EVENT_COLUMN_COUNT) current.push('')
  if ((current[19] ?? '').trim() === status) return status
  // Keep UPDATED AT as the last dispatch/ack time so accepted-without-processed timeout is not reset.
  current[19] = status
  const sheetRow = rowIndex + 1
  await sheets.updateValues(
    config.spreadsheetId,
    `${quoteSheetTabForA1(config.eventsTab)}!A${sheetRow}:${columnLetter(ENQUIRY_EVENT_COLUMN_COUNT)}${sheetRow}`,
    [current],
  )
  console.info(`${LOG} crm mirror eventId=${eventId} status=${status}`)
  return status
}

export async function refreshCrmMirrorStatusSafely(
  input: { enquiryId: string } & SafeDeps,
): Promise<'ready' | 'pending' | 'skipped' | 'failed'> {
  try {
    return await withTimeout(
      refreshCrmMirrorStatus(input),
      input.timeoutMs ?? DEFAULT_EVENT_TIMEOUT_MS,
    )
  } catch (error) {
    console.error(
      `${LOG} crm mirror refresh failed enquiryId=${input.enquiryId} reason=${describeError(error)}`,
    )
    return 'failed'
  }
}

export async function acknowledgeEnquiryEventSafely(
  input: {
    eventId: string
    destination: string
    status: 'accepted' | 'processed' | 'failed'
    error?: string
  } & SafeDeps,
): Promise<AckOutcome | { status: 'failed'; reason: string }> {
  try {
    return await withTimeout(
      acknowledgeEnquiryEvent(input),
      input.timeoutMs ?? DEFAULT_EVENT_TIMEOUT_MS,
    )
  } catch (error) {
    const reason = describeError(error)
    console.error(`${LOG} ack failed eventId=${input.eventId} reason=${reason}`)
    return { status: 'failed', reason }
  }
}

/** After a successful enquiry save: register, recover, then dispatch retryable synthetic events. */
export async function recordEnquiryCreatedAfterSave(
  input: { payload: EnquiryPayload; lead: NormalizedLead } & SafeDeps,
): Promise<void> {
  await registerEnquiryCreatedSafely(input)
  await recoverMissingEnquiryCreatedEventsSafely({
    env: input.env,
    sheets: input.sheets,
    timeoutMs: input.timeoutMs,
    nowIso: input.nowIso,
    limit: DEFAULT_RECOVERY_LIMIT,
  })
  const readiness = await evaluateCrmProcessingReadiness({
    enquiryId: input.lead.leadId,
    env: input.env,
    sheets: input.sheets,
    timeoutMs: input.timeoutMs,
    nowIso: input.nowIso,
  })
  if (!readiness.canTrigger) {
    console.info(
      `${LOG} dispatch skipped enquiryId=${input.lead.leadId} reason=${readiness.reason} crmMirror=${readiness.crmMirrorStatus}`,
    )
    return
  }
  await dispatchPendingEnquiryEventsSafely({
    env: input.env,
    sheets: input.sheets,
    fetchImpl: input.fetchImpl,
    timeoutMs: input.timeoutMs,
    nowIso: input.nowIso,
  })
}
