import { google } from 'googleapis'

import { columnLetter, quoteSheetTabForA1 } from '@/lib/enquiryGoogleSheets'
import type { EnquiryPayload } from '@/lib/enquiryPayload'
import type { NormalizedLead } from '@/lib/normalizedLead'

/**
 * Parallel, best-effort mirror of website enquiries into the New CRM `Raw_Enquiries` tab.
 * The destination schema is owned by the CRM: headers are validated, never written.
 */

const LOG = '[crm/raw_enquiries]'

export const CRM_RAW_ENQUIRIES_HEADERS = [
  'enquiry_id',
  'received_at',
  'source_system',
  'business_type',
  'full_name',
  'email',
  'phone',
  'whatsapp',
  'organisation_name',
  'country',
  'product_interest',
  'travellers',
  'expected_arrival',
  'expected_departure',
  'message',
  'acquisition_source',
  'acquisition_medium',
  'entry_channel',
  'campaign',
  'landing_page',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'raw_payload',
  'processing_status',
  'processed_at',
  'contact_id',
  'opportunity_id',
  'processing_error',
  'number_of_children',
  'children_ages',
] as const

export type CrmRawEnquiryHeader = (typeof CRM_RAW_ENQUIRIES_HEADERS)[number]
/** `travellers` is numeric for exact counts; ranges ("3–4", "5+") stay text. */
export type CrmRawEnquiryRecord = Record<Exclude<CrmRawEnquiryHeader, 'travellers'>, string> & {
  travellers: number | string
}
export type CrmCellValue = string | number

export const CRM_RAW_ENQUIRIES_COLUMN_COUNT = CRM_RAW_ENQUIRIES_HEADERS.length
const LAST_COLUMN = columnLetter(CRM_RAW_ENQUIRIES_COLUMN_COUNT)

export const DEFAULT_CRM_SHEET_TAB = 'Raw_Enquiries'
const SOURCE_SYSTEM = 'Ecotone website'
const ENTRY_CHANNEL = 'Web form'
const INITIAL_PROCESSING_STATUS = 'Pending'

const DEFAULT_INGEST_TIMEOUT_MS = 8000
const DEFAULT_UPDATE_TIMEOUT_MS = 10000
/** Follow-up updates can arrive before the background append has landed. */
const DEFAULT_UPDATE_RETRY_DELAYS_MS = [1500, 3000]

/** Columns follow-up endpoints may change. Identity, timestamps and raw_payload are immutable. */
export type CrmUpdatableField = 'expected_arrival' | 'expected_departure' | 'message'
export type CrmUpdatableFields = Partial<Record<CrmUpdatableField, string>>

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

export type CrmConfig =
  | {
      enabled: false
      reason: 'not_enabled' | 'missing_spreadsheet_id' | 'non_production_not_allowed'
      environment: string
    }
  | {
      enabled: true
      spreadsheetId: string
      sheetTab: string
      environment: string
      /** Outside production only synthetic test enquiries may reach the CRM. */
      requireSyntheticEmail: boolean
    }

export type CrmEnv = Record<string, string | undefined>

export function resolveCrmConfig(env: CrmEnv = process.env): CrmConfig {
  const environment = env.VERCEL_ENV?.trim() || 'local'
  if (env.CRM_INGESTION_ENABLED?.trim() !== 'true') {
    return { enabled: false, reason: 'not_enabled', environment }
  }
  const spreadsheetId = env.CRM_SPREADSHEET_ID?.trim()
  if (!spreadsheetId) {
    return { enabled: false, reason: 'missing_spreadsheet_id', environment }
  }
  const isProduction = environment === 'production'
  if (!isProduction && env.CRM_ALLOW_NON_PRODUCTION?.trim() !== 'true') {
    return { enabled: false, reason: 'non_production_not_allowed', environment }
  }
  return {
    enabled: true,
    spreadsheetId,
    sheetTab: env.CRM_SHEET_TAB?.trim() || DEFAULT_CRM_SHEET_TAB,
    environment,
    requireSyntheticEmail: !isProduction,
  }
}

const SYNTHETIC_EMAIL_DOMAINS = ['example.com', 'example.org', 'example.net']
const SYNTHETIC_EMAIL_TLDS = ['.test', '.invalid', '.example']

/** RFC 2606 / 6761 reserved domains — never deliverable, safe for test submissions. */
export function isSyntheticTestEmail(email: string): boolean {
  const at = email.trim().toLowerCase().lastIndexOf('@')
  if (at < 1) return false
  const domain = email.trim().toLowerCase().slice(at + 1)
  if (!domain) return false
  if (SYNTHETIC_EMAIL_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`))) return true
  return SYNTHETIC_EMAIL_TLDS.some((tld) => domain.endsWith(tld))
}

/**
 * Synthetic CRM records (TEST-prefixed enquiry IDs or reserved test-domain emails) must be
 * excluded from agent processing and commercial reporting. See docs/crm-raw-enquiries.md.
 */
export function isSyntheticCrmEnquiry(row: { enquiryId: string; email: string }): boolean {
  return /^TEST/i.test(row.enquiryId.trim()) || isSyntheticTestEmail(row.email)
}

// ---------------------------------------------------------------------------
// Mapping
// ---------------------------------------------------------------------------

/** Plan-journey traveller types that describe private travel. Academic and company stay unknown. */
const B2C_PLAN_JOURNEY_TRAVELLER_TYPES = new Set(['family', 'independent'])

function resolveBusinessType(payload: EnquiryPayload): string {
  switch (payload.kind) {
    case 'plan_journey':
      return B2C_PLAN_JOURNEY_TRAVELLER_TYPES.has((payload.travellerType ?? '').trim().toLowerCase())
        ? 'B2C'
        : ''
    case 'wonder_beyond_the_wonder':
    case 'manu_conservation_volunteer':
      return 'B2C'
    default:
      return ''
  }
}

const UNKNOWN_ANSWERS = new Set(['not sure yet', 'not provided'])

function blankIfUnknown(value: string | null | undefined): string {
  const trimmed = (value ?? '').trim()
  return UNKNOWN_ANSWERS.has(trimmed.toLowerCase()) ? '' : trimmed
}

/** Exact counts become numbers ("Just me" = 1); ranges stay as submitted text; unknown stays blank. */
function resolveTravellers(payload: EnquiryPayload): number | string {
  if (payload.kind === 'plan_journey' || payload.kind === 'book_experience') {
    return Number.isInteger(payload.partySize) && payload.partySize > 0 ? payload.partySize : ''
  }
  const answer = blankIfUnknown(payload.groupSize)
  if (answer.toLowerCase() === 'just me') return 1
  if (/^\d+$/.test(answer) && Number(answer) > 0) return Number(answer)
  return answer
}

function resolveProductInterest(payload: EnquiryPayload, lead: NormalizedLead): string {
  if (payload.kind === 'wonder_beyond_the_wonder') return blankIfUnknown(payload.interest)
  return lead.experienceName.trim()
}

type UtmFields = {
  source: string
  medium: string
  campaign: string
  content: string
  term: string
}

function readPageUrlParams(pageUrl: string): URLSearchParams | null {
  const trimmed = pageUrl.trim()
  if (!trimmed) return null
  try {
    return new URL(trimmed, 'https://www.ecotone.eco').searchParams
  } catch {
    return null
  }
}

const UTM_PAYLOAD_FIELD = {
  source: 'utmSource',
  medium: 'utmMedium',
  campaign: 'utmCampaign',
  content: 'utmContent',
  term: 'utmTerm',
} as const

function payloadUtmValue(payload: EnquiryPayload, key: keyof UtmFields): string {
  const field = UTM_PAYLOAD_FIELD[key]
  const topLevel =
    payload.kind === 'wonder_beyond_the_wonder' || payload.kind === 'manu_conservation_volunteer'
      ? payload[field].trim()
      : ''
  return topLevel || (payload.attribution?.[field] ?? '').trim()
}

/** Order: payload campaign fields, shared attribution touch, then the submit page's query string. */
function resolveUtms(payload: EnquiryPayload, params: URLSearchParams | null): UtmFields {
  const pick = (key: keyof UtmFields) =>
    payloadUtmValue(payload, key) || (params?.get(`utm_${key}`) ?? '').trim()
  return {
    source: pick('source'),
    medium: pick('medium'),
    campaign: pick('campaign'),
    content: pick('content'),
    term: pick('term'),
  }
}

function hasGoogleAdsClickId(payload: EnquiryPayload, params: URLSearchParams | null): boolean {
  const fromPayload =
    payload.kind === 'wonder_beyond_the_wonder' || payload.kind === 'manu_conservation_volunteer'
      ? [payload.gclid, payload.gbraid, payload.wbraid]
      : []
  const a = payload.attribution
  const fromAttribution = a ? [a.gclid, a.gbraid, a.wbraid] : []
  const fromUrl = ['gclid', 'gbraid', 'wbraid'].map((k) => params?.get(k) ?? '')
  return [...fromPayload, ...fromAttribution, ...fromUrl].some((v) => v.trim() !== '')
}

/** CRM display labels (as used in New CRM: "Meta", "ChatGPT", "Paid social"). Keys are lowercased UTMs. */
const SOURCE_LABELS: Record<string, string> = {
  meta: 'Meta',
  facebook: 'Facebook',
  'facebook.com': 'Facebook',
  'm.facebook.com': 'Facebook',
  'l.facebook.com': 'Facebook',
  fb: 'Facebook',
  instagram: 'Instagram',
  'instagram.com': 'Instagram',
  'l.instagram.com': 'Instagram',
  ig: 'Instagram',
  google: 'Google',
  'google.com': 'Google',
  adwords: 'Google',
  googleads: 'Google',
  google_ads: 'Google',
  chatgpt: 'ChatGPT',
  'chatgpt.com': 'ChatGPT',
  openai: 'ChatGPT',
  bing: 'Bing',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
  whatsapp: 'WhatsApp',
  brevo: 'Brevo',
  organic: 'Organic',
}

const MEDIUM_LABELS: Record<string, string> = {
  paid_social: 'Paid social',
  paidsocial: 'Paid social',
  'paid-social': 'Paid social',
  'paid social': 'Paid social',
  social_paid: 'Paid social',
  cpc: 'Paid search',
  ppc: 'Paid search',
  paid_search: 'Paid search',
  paidsearch: 'Paid search',
  'paid-search': 'Paid search',
  'paid search': 'Paid search',
  paid: 'Paid',
  cpm: 'Display',
  display: 'Display',
  social: 'Social',
  organic_social: 'Organic social',
  organic: 'Organic',
  email: 'Email',
  'e-mail': 'Email',
  newsletter: 'Email',
  referral: 'Referral',
  affiliate: 'Affiliate',
}

/** Unlisted values: sentence case with separators as spaces ("partner_site" → "Partner site"). */
function toCrmLabel(value: string, labels: Record<string, string>): string {
  const token = value.trim().toLowerCase()
  if (!token) return ''
  const known = labels[token]
  if (known) return known
  const spaced = token.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim()
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

/**
 * CRM-labelled acquisition from explicit evidence only. Missing UTMs stay blank —
 * never classified as Direct or Organic. A Google Ads click ID implies Google / Paid search.
 */
function resolveAcquisition(
  utms: UtmFields,
  hasClickId: boolean,
): { source: string; medium: string } {
  let source = toCrmLabel(utms.source, SOURCE_LABELS)
  let medium = toCrmLabel(utms.medium, MEDIUM_LABELS)
  if (hasClickId) {
    if (!source) source = 'Google'
    if (!medium && source === 'Google') medium = 'Paid search'
  }
  return { source, medium }
}

export function buildCrmRawEnquiryRecord(
  payload: EnquiryPayload,
  lead: NormalizedLead,
): CrmRawEnquiryRecord {
  const pageUrl = payload.pageUrl.trim()
  const params = readPageUrlParams(pageUrl)
  const utms = resolveUtms(payload, params)
  const acquisition = resolveAcquisition(utms, hasGoogleAdsClickId(payload, params))
  const phone = lead.phoneNumber.trim()
  const whatsapp =
    payload.kind === 'wonder_beyond_the_wonder' && payload.contactChannel === 'whatsapp' ? phone : ''

  return {
    enquiry_id: lead.leadId,
    received_at: lead.dateTimeIso,
    source_system: SOURCE_SYSTEM,
    business_type: resolveBusinessType(payload),
    full_name: lead.fullName.trim(),
    email: lead.email.trim(),
    phone,
    whatsapp,
    organisation_name: '',
    country: '',
    product_interest: resolveProductInterest(payload, lead),
    travellers: resolveTravellers(payload),
    expected_arrival: '',
    expected_departure: '',
    message: lead.messageNote.trim(),
    acquisition_source: acquisition.source,
    acquisition_medium: acquisition.medium,
    entry_channel: ENTRY_CHANNEL,
    campaign: lead.campaignName.trim(),
    landing_page: payload.attribution?.landingPage.trim() || pageUrl || lead.landingPage.trim(),
    utm_source: utms.source,
    utm_medium: utms.medium,
    utm_campaign: utms.campaign,
    utm_content: utms.content,
    utm_term: utms.term,
    raw_payload: lead.rawPayload,
    processing_status: INITIAL_PROCESSING_STATUS,
    processed_at: '',
    contact_id: '',
    opportunity_id: '',
    processing_error: '',
    number_of_children: '',
    children_ages: '',
  }
}

export function crmRecordToRow(record: CrmRawEnquiryRecord): CrmCellValue[] {
  return CRM_RAW_ENQUIRIES_HEADERS.map((header) => record[header])
}

const MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
}

function isoDate(year: number, month: number, day: number): string | null {
  const d = new Date(Date.UTC(year, month - 1, day))
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) {
    return null
  }
  return d.toISOString().slice(0, 10)
}

/**
 * Parse a confirmed fixed departure label such as "30 Sep – 31 Oct 2026" or
 * "27 Dec 2027 – 28 Jan 2028" into ISO dates. Returns null for anything else.
 */
export function parseFixedDepartureRange(
  label: string,
): { arrival: string; departure: string } | null {
  const match = label
    .trim()
    .match(/^(\d{1,2})\s+([A-Za-z]{3})(?:\s+(\d{4}))?\s*[–—-]\s*(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/)
  if (!match) return null
  const [, startDay, startMon, startYearRaw, endDay, endMon, endYearRaw] = match
  const startMonth = MONTHS[startMon!.toLowerCase()]
  const endMonth = MONTHS[endMon!.toLowerCase()]
  if (!startMonth || !endMonth) return null
  const endYear = Number(endYearRaw)
  const startYear = startYearRaw ? Number(startYearRaw) : startMonth > endMonth ? endYear - 1 : endYear
  const arrival = isoDate(startYear, startMonth, Number(startDay))
  const departure = isoDate(endYear, endMonth, Number(endDay))
  if (!arrival || !departure || arrival > departure) return null
  return { arrival, departure }
}

// ---------------------------------------------------------------------------
// Sheets operations
// ---------------------------------------------------------------------------

type RequestOptions = { timeout?: number }

/** Minimal subset of `sheets.spreadsheets.values` used here (allows an in-memory fake in tests). */
export type CrmSheetValuesApi = {
  get(
    params: { spreadsheetId: string; range: string },
    options?: RequestOptions,
  ): Promise<{ data: { values?: unknown[][] | null } }>
  append(
    params: {
      spreadsheetId: string
      range: string
      valueInputOption: 'RAW'
      insertDataOption: 'INSERT_ROWS'
      requestBody: { values: CrmCellValue[][] }
    },
    options?: RequestOptions,
  ): Promise<unknown>
  batchUpdate(
    params: {
      spreadsheetId: string
      requestBody: {
        valueInputOption: 'RAW'
        data: Array<{ range: string; values: string[][] }>
      }
    },
    options?: RequestOptions,
  ): Promise<unknown>
}

export function createCrmSheetValuesApi(env: CrmEnv = process.env): CrmSheetValuesApi {
  const clientEmail = env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim()
  const privateKey = env.GOOGLE_PRIVATE_KEY
  if (!clientEmail || !privateKey) throw new Error('Missing Google service account credentials')

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey.replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  const values = google.sheets({ version: 'v4', auth }).spreadsheets.values
  return {
    get: async (params, options) => values.get(params, options),
    append: async (params, options) => values.append(params, options),
    batchUpdate: async (params, options) => values.batchUpdate(params, options),
  }
}

export type CrmHeaderValidation =
  | { ok: true }
  | { ok: false; column: string; expected: string; found: string }

export function validateCrmHeaderRow(row: unknown[] | undefined): CrmHeaderValidation {
  for (let i = 0; i < CRM_RAW_ENQUIRIES_COLUMN_COUNT; i++) {
    const expected = CRM_RAW_ENQUIRIES_HEADERS[i]!
    const found = String(row?.[i] ?? '').trim()
    if (found !== expected) return { ok: false, column: columnLetter(i + 1), expected, found }
  }
  return { ok: true }
}

class CrmTimeoutError extends Error {
  constructor() {
    super('crm_timeout')
  }
}

function deadlineFrom(timeoutMs: number) {
  const endsAt = Date.now() + timeoutMs
  return {
    remaining: () => Math.max(1, endsAt - Date.now()),
    race<T>(promise: Promise<T>): Promise<T> {
      let timer: ReturnType<typeof setTimeout> | undefined
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new CrmTimeoutError()), Math.max(1, endsAt - Date.now()))
      })
      return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
    },
  }
}

type Deadline = ReturnType<typeof deadlineFrom>

async function readHeaderRow(
  api: CrmSheetValuesApi,
  spreadsheetId: string,
  sheetTab: string,
  deadline: Deadline,
): Promise<CrmHeaderValidation> {
  const res = await deadline.race(
    api.get(
      { spreadsheetId, range: `${quoteSheetTabForA1(sheetTab)}!A1:${LAST_COLUMN}1` },
      { timeout: deadline.remaining() },
    ),
  )
  return validateCrmHeaderRow(res.data.values?.[0])
}

/** 1-based sheet row numbers (row 1 is the header) whose enquiry_id matches exactly. */
async function findEnquiryRows(
  api: CrmSheetValuesApi,
  spreadsheetId: string,
  sheetTab: string,
  enquiryId: string,
  deadline: Deadline,
): Promise<number[]> {
  const res = await deadline.race(
    api.get(
      { spreadsheetId, range: `${quoteSheetTabForA1(sheetTab)}!A:A` },
      { timeout: deadline.remaining() },
    ),
  )
  const rows = res.data.values ?? []
  const matches: number[] = []
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i]?.[0] ?? '').trim() === enquiryId) matches.push(i + 1)
  }
  return matches
}

export type CrmAppendResult =
  | { status: 'appended' }
  | { status: 'duplicate' }
  | { status: 'header_mismatch'; detail: string }

/** Validate headers, skip existing enquiry IDs, then append one RAW row (no formula evaluation). */
export async function appendCrmRawEnquiry(
  api: CrmSheetValuesApi,
  spreadsheetId: string,
  sheetTab: string,
  record: CrmRawEnquiryRecord,
  timeoutMs: number = DEFAULT_INGEST_TIMEOUT_MS,
): Promise<CrmAppendResult> {
  const deadline = deadlineFrom(timeoutMs)
  const headers = await readHeaderRow(api, spreadsheetId, sheetTab, deadline)
  if (!headers.ok) {
    return {
      status: 'header_mismatch',
      detail: `column=${headers.column} expected=${JSON.stringify(headers.expected)} found=${JSON.stringify(headers.found)}`,
    }
  }
  const existing = await findEnquiryRows(api, spreadsheetId, sheetTab, record.enquiry_id, deadline)
  if (existing.length > 0) return { status: 'duplicate' }

  await deadline.race(
    api.append(
      {
        spreadsheetId,
        range: `${quoteSheetTabForA1(sheetTab)}!A:${LAST_COLUMN}`,
        valueInputOption: 'RAW',
        insertDataOption: 'INSERT_ROWS',
        requestBody: { values: [crmRecordToRow(record)] },
      },
      { timeout: deadline.remaining() },
    ),
  )
  return { status: 'appended' }
}

export type CrmUpdateResult =
  | { status: 'updated'; rowNumber: number }
  | { status: 'not_found' }
  | { status: 'duplicate_enquiry_id' }
  | { status: 'header_mismatch'; detail: string }
  | { status: 'non_synthetic_row' }
  | { status: 'nothing_to_update' }

const EMAIL_COLUMN = columnLetter(CRM_RAW_ENQUIRIES_HEADERS.indexOf('email') + 1)

/** Update only the given cells of the row whose enquiry_id matches exactly. Never appends. */
export async function updateCrmRawEnquiryFields(
  api: CrmSheetValuesApi,
  spreadsheetId: string,
  sheetTab: string,
  enquiryId: string,
  fields: CrmUpdatableFields,
  options: { timeoutMs?: number; requireSyntheticEmail?: boolean } = {},
): Promise<CrmUpdateResult> {
  const entries = (Object.entries(fields) as Array<[CrmUpdatableField, string | undefined]>).filter(
    (entry): entry is [CrmUpdatableField, string] => typeof entry[1] === 'string',
  )
  if (entries.length === 0) return { status: 'nothing_to_update' }

  const deadline = deadlineFrom(options.timeoutMs ?? DEFAULT_INGEST_TIMEOUT_MS)
  const headers = await readHeaderRow(api, spreadsheetId, sheetTab, deadline)
  if (!headers.ok) {
    return {
      status: 'header_mismatch',
      detail: `column=${headers.column} expected=${JSON.stringify(headers.expected)} found=${JSON.stringify(headers.found)}`,
    }
  }
  const rows = await findEnquiryRows(api, spreadsheetId, sheetTab, enquiryId, deadline)
  if (rows.length === 0) return { status: 'not_found' }
  if (rows.length > 1) return { status: 'duplicate_enquiry_id' }
  const rowNumber = rows[0]!
  const tab = quoteSheetTabForA1(sheetTab)

  if (options.requireSyntheticEmail) {
    const emailRes = await deadline.race(
      api.get(
        { spreadsheetId, range: `${tab}!${EMAIL_COLUMN}${rowNumber}` },
        { timeout: deadline.remaining() },
      ),
    )
    if (!isSyntheticTestEmail(String(emailRes.data.values?.[0]?.[0] ?? ''))) {
      return { status: 'non_synthetic_row' }
    }
  }

  await deadline.race(
    api.batchUpdate(
      {
        spreadsheetId,
        requestBody: {
          valueInputOption: 'RAW',
          data: entries.map(([field, value]) => ({
            range: `${tab}!${columnLetter(CRM_RAW_ENQUIRIES_HEADERS.indexOf(field) + 1)}${rowNumber}`,
            values: [[value]],
          })),
        },
      },
      { timeout: deadline.remaining() },
    ),
  )
  return { status: 'updated', rowNumber }
}

// ---------------------------------------------------------------------------
// Safe entry points (never throw) for `after()` callbacks
// ---------------------------------------------------------------------------

export type CrmSafeOutcome =
  | { status: 'skipped'; reason: string }
  | { status: 'timeout' }
  | { status: 'failed'; reason: string }
  | CrmAppendResult
  | CrmUpdateResult

function describeError(error: unknown): string {
  if (!(error instanceof Error)) return 'unknown'
  const gaxios = error as Error & {
    response?: { status?: number; data?: { error?: { status?: string; message?: string } } }
  }
  const parts = [`message=${error.message}`]
  if (gaxios.response?.status != null) parts.push(`httpStatus=${gaxios.response.status}`)
  const apiError = gaxios.response?.data?.error
  if (apiError?.status) parts.push(`apiStatus=${apiError.status}`)
  if (apiError?.message && apiError.message !== error.message) parts.push(`apiMessage=${apiError.message}`)
  return parts.join(' ')
}

type SafeDeps = {
  env?: CrmEnv
  createValuesApi?: (env: CrmEnv) => CrmSheetValuesApi
  timeoutMs?: number
}

export async function ingestCrmRawEnquirySafely(
  input: { payload: EnquiryPayload; lead: NormalizedLead } & SafeDeps,
): Promise<CrmSafeOutcome> {
  const enquiryId = input.lead.leadId
  const env = input.env ?? process.env
  try {
    const config = resolveCrmConfig(env)
    if (!config.enabled) {
      console.info(`${LOG} ingest skipped reason=${config.reason} env=${config.environment} enquiryId=${enquiryId}`)
      return { status: 'skipped', reason: config.reason }
    }
    if (config.requireSyntheticEmail && !isSyntheticTestEmail(input.lead.email)) {
      console.info(`${LOG} ingest skipped reason=non_synthetic_email env=${config.environment} enquiryId=${enquiryId}`)
      return { status: 'skipped', reason: 'non_synthetic_email' }
    }

    const api = (input.createValuesApi ?? createCrmSheetValuesApi)(env)
    const record = buildCrmRawEnquiryRecord(input.payload, input.lead)
    const result = await appendCrmRawEnquiry(
      api,
      config.spreadsheetId,
      config.sheetTab,
      record,
      input.timeoutMs ?? DEFAULT_INGEST_TIMEOUT_MS,
    )
    if (result.status === 'header_mismatch') {
      console.error(`${LOG} ingest header_mismatch ${result.detail} tab=${JSON.stringify(config.sheetTab)} enquiryId=${enquiryId}`)
    } else {
      console.info(`${LOG} ingest ${result.status} tab=${JSON.stringify(config.sheetTab)} enquiryId=${enquiryId}`)
    }
    return result
  } catch (error) {
    if (error instanceof CrmTimeoutError) {
      console.error(`${LOG} ingest timeout enquiryId=${enquiryId}`)
      return { status: 'timeout' }
    }
    const reason = describeError(error)
    console.error(`${LOG} ingest failed ${reason} enquiryId=${enquiryId}`)
    return { status: 'failed', reason }
  }
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export async function mirrorCrmRawEnquiryUpdateSafely(
  input: {
    enquiryId: string
    fields: CrmUpdatableFields
    retryDelaysMs?: number[]
  } & SafeDeps,
): Promise<CrmSafeOutcome> {
  const { enquiryId } = input
  const env = input.env ?? process.env
  try {
    const config = resolveCrmConfig(env)
    if (!config.enabled) {
      console.info(`${LOG} update skipped reason=${config.reason} env=${config.environment} enquiryId=${enquiryId}`)
      return { status: 'skipped', reason: config.reason }
    }

    const api = (input.createValuesApi ?? createCrmSheetValuesApi)(env)
    const deadline = deadlineFrom(input.timeoutMs ?? DEFAULT_UPDATE_TIMEOUT_MS)
    const retryDelays = input.retryDelaysMs ?? DEFAULT_UPDATE_RETRY_DELAYS_MS
    let result: CrmUpdateResult
    for (let attempt = 0; ; attempt++) {
      result = await deadline.race(
        updateCrmRawEnquiryFields(api, config.spreadsheetId, config.sheetTab, enquiryId, input.fields, {
          timeoutMs: deadline.remaining(),
          requireSyntheticEmail: config.requireSyntheticEmail,
        }),
      )
      if (result.status !== 'not_found' || attempt >= retryDelays.length) break
      await deadline.race(sleep(retryDelays[attempt]!))
    }

    if (result.status === 'updated') {
      console.info(`${LOG} update ok row=${result.rowNumber} fields=${Object.keys(input.fields).join(',')} enquiryId=${enquiryId}`)
    } else if (result.status === 'header_mismatch') {
      console.error(`${LOG} update header_mismatch ${result.detail} enquiryId=${enquiryId}`)
    } else {
      console.error(`${LOG} update ${result.status} enquiryId=${enquiryId}`)
    }
    return result
  } catch (error) {
    if (error instanceof CrmTimeoutError) {
      console.error(`${LOG} update timeout enquiryId=${enquiryId}`)
      return { status: 'timeout' }
    }
    const reason = describeError(error)
    console.error(`${LOG} update failed ${reason} enquiryId=${enquiryId}`)
    return { status: 'failed', reason }
  }
}

/** Follow-up mapping for a confirmed fixed departure (allowlisted upstream). */
export function crmFieldsForFixedTravelDate(travelDate: string): CrmUpdatableFields | null {
  const range = parseFixedDepartureRange(travelDate)
  if (!range) return null
  return { expected_arrival: range.arrival, expected_departure: range.departure }
}

/** Free-text preferred dates are never converted into exact dates; they are kept in the message. */
export function crmFieldsForOtherDates(preferredDates: string, message: string): CrmUpdatableFields {
  const lines = [`Preferred dates: ${preferredDates.trim()}`]
  if (message.trim()) lines.push('', message.trim())
  return { message: lines.join('\n') }
}
