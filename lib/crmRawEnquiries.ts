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
      reason:
        | 'not_enabled'
        | 'missing_spreadsheet_id'
        | 'missing_ingest_url'
        | 'missing_ingest_secret'
        | 'non_production_not_allowed'
      environment: string
    }
  | {
      enabled: true
      spreadsheetId: string
      sheetTab: string
      ingestUrl: string
      ingestSecret: string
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
  const ingestUrl = env.CRM_INGEST_URL?.trim()
  if (!ingestUrl) {
    return { enabled: false, reason: 'missing_ingest_url', environment }
  }
  const ingestSecret = env.CRM_INGEST_SECRET?.trim()
  if (!ingestSecret) {
    return { enabled: false, reason: 'missing_ingest_secret', environment }
  }
  const isProduction = environment === 'production'
  if (!isProduction && env.CRM_ALLOW_NON_PRODUCTION?.trim() !== 'true') {
    return { enabled: false, reason: 'non_production_not_allowed', environment }
  }
  return {
    enabled: true,
    spreadsheetId,
    sheetTab: env.CRM_SHEET_TAB?.trim() || DEFAULT_CRM_SHEET_TAB,
    ingestUrl,
    ingestSecret,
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
  return ensureCrmRowWidth(CRM_RAW_ENQUIRIES_HEADERS.map((header) => record[header]))
}

/** Always 33 cells — trailing blanks stay as "" so Sheets cannot shrink the logical row. */
export function ensureCrmRowWidth(row: readonly CrmCellValue[]): CrmCellValue[] {
  const out: CrmCellValue[] = row.slice(0, CRM_RAW_ENQUIRIES_COLUMN_COUNT).map((cell) =>
    cell === undefined || cell === null ? '' : cell,
  )
  while (out.length < CRM_RAW_ENQUIRIES_COLUMN_COUNT) out.push('')
  return out
}

/** @deprecated Prefer atomic insertDimension writes; kept for callers/tests that still reference it. */
export function crmHeaderAnchoredAppendRange(sheetTab: string): string {
  return `${quoteSheetTabForA1(sheetTab)}!A1:${LAST_COLUMN}1`
}

/** Map a CRM cell to Sheets `userEnteredValue` (numbers stay numeric; everything else is a string). */
export function crmCellToUserEnteredValue(
  cell: CrmCellValue,
): { numberValue: number } | { stringValue: string } {
  if (typeof cell === 'number' && Number.isFinite(cell)) return { numberValue: cell }
  return { stringValue: cell == null ? '' : String(cell) }
}

/**
 * 1-based last row in column A that holds a non-empty enquiry_id.
 * Returns 1 when only the header is present (next write goes to row 2).
 * Prefers absolute row maps from `getEnquiryColumnA`; falls back to values.get-style arrays.
 */
export function lastOccupiedEnquiryRowFromColumnA(
  columnA: unknown[][] | Map<number, string> | null | undefined,
): number {
  if (columnA instanceof Map) {
    let last = 1
    for (const [rowNumber, value] of columnA) {
      if (rowNumber > 1 && String(value ?? '').trim()) last = Math.max(last, rowNumber)
    }
    return last
  }
  const rows = columnA ?? []
  let last = 1
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i]?.[0] ?? '').trim()) last = i + 1
  }
  return last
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

export type CrmSheetProperties = {
  sheetId: number
  /** Current grid row capacity (including empty rows). */
  rowCount: number
}

/**
 * Sheets client used by CRM follow-up updates (and optional read helpers).
 * New-row ingestion goes through the LockService HTTP ingest endpoint — never Sheets writes.
 */
export type CrmSheetValuesApi = {
  get(
    params: { spreadsheetId: string; range: string },
    options?: RequestOptions,
  ): Promise<{ data: { values?: unknown[][] | null } }>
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
  getSheetProperties(
    params: { spreadsheetId: string; sheetTab: string },
    options?: RequestOptions,
  ): Promise<CrmSheetProperties>
  /**
   * Column A values keyed by absolute 1-based sheet row (header = row 1).
   * Uses grid data so empty middle rows cannot collapse indices the way values.get A:A can.
   */
  getEnquiryColumnA(
    params: { spreadsheetId: string; sheetTab: string },
    options?: RequestOptions,
  ): Promise<{ sheetId: number; rowCount: number; columnA: Map<number, string> }>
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
  const sheetsApi = google.sheets({ version: 'v4', auth })
  const values = sheetsApi.spreadsheets.values

  async function getEnquiryColumnA(
    { spreadsheetId, sheetTab }: { spreadsheetId: string; sheetTab: string },
    options?: RequestOptions,
  ) {
    const wanted = sheetTab.trim()
    const res = await sheetsApi.spreadsheets.get(
      {
        spreadsheetId,
        ranges: [`${quoteSheetTabForA1(wanted)}!A:A`],
        includeGridData: true,
        fields:
          'sheets(properties(sheetId,title,gridProperties(rowCount)),data(startRow,rowData(values(formattedValue))))',
      },
      options,
    )
    const sheet = res.data.sheets?.find((s) => (s.properties?.title ?? '') === wanted)
    const sheetId = sheet?.properties?.sheetId
    const rowCount = sheet?.properties?.gridProperties?.rowCount
    if (sheetId == null || rowCount == null) {
      throw new Error(`CRM sheet tab not found: ${JSON.stringify(sheetTab)}`)
    }
    const columnA = new Map<number, string>()
    for (const block of sheet?.data ?? []) {
      const startRow = block.startRow ?? 0
      const rowData = block.rowData ?? []
      for (let i = 0; i < rowData.length; i++) {
        const value = String(rowData[i]?.values?.[0]?.formattedValue ?? '').trim()
        columnA.set(startRow + i + 1, value)
      }
    }
    return { sheetId, rowCount, columnA }
  }

  return {
    get: async (params, options) => values.get(params, options),
    batchUpdate: async (params, options) => values.batchUpdate(params, options),
    getSheetProperties: async ({ spreadsheetId, sheetTab }, options) => {
      const ctx = await getEnquiryColumnA({ spreadsheetId, sheetTab }, options)
      return { sheetId: ctx.sheetId, rowCount: ctx.rowCount }
    },
    getEnquiryColumnA,
  }
}

// ---------------------------------------------------------------------------
// LockService HTTP ingest (new-row writes — no direct Sheets writes)
// ---------------------------------------------------------------------------

export type CrmIngestSuccessStatus = 'inserted' | 'duplicate'

export type CrmIngestServiceResult =
  | {
      ok: true
      status: CrmIngestSuccessStatus
      enquiry_id: string
      row: number
    }
  | { ok: false; error: string }

export class CrmIngestResponseError extends Error {
  readonly errorCode: string
  constructor(errorCode: string) {
    super(`crm_ingest_${errorCode}`)
    this.errorCode = errorCode
  }
}

/** Validate the Apps Script JSON body. HTTP 200 alone is not success. */
export function parseCrmIngestServiceResponse(data: unknown): CrmIngestServiceResult {
  if (!data || typeof data !== 'object') {
    return { ok: false, error: 'invalid_response' }
  }
  const body = data as Record<string, unknown>
  if (body.ok === true) {
    const status = body.status
    if (status !== 'inserted' && status !== 'duplicate') {
      return { ok: false, error: 'invalid_response_status' }
    }
    const enquiryId = typeof body.enquiry_id === 'string' ? body.enquiry_id.trim() : ''
    if (!enquiryId) return { ok: false, error: 'invalid_response_enquiry_id' }
    const row = typeof body.row === 'number' && Number.isFinite(body.row) ? body.row : Number(body.row)
    if (!Number.isInteger(row) || row < 2) return { ok: false, error: 'invalid_response_row' }
    return { ok: true, status, enquiry_id: enquiryId, row }
  }
  if (body.ok === false) {
    const error = typeof body.error === 'string' && body.error.trim() ? body.error.trim() : 'unknown_error'
    return { ok: false, error }
  }
  return { ok: false, error: 'invalid_response' }
}

export type CrmIngestClient = {
  postRow(row: CrmCellValue[], options?: { timeoutMs?: number }): Promise<CrmIngestServiceResult>
}

/**
 * Apps Script web apps respond with HTTP 302 to a googleusercontent echo URL.
 * The POST is processed on the first hop; the JSON body is retrieved with GET on the redirect.
 * Standard fetch redirect-follow may re-POST and get 405 — handle redirects manually.
 */
export async function fetchCrmIngestJson(
  ingestUrl: string,
  payload: unknown,
  options: { timeoutMs: number; fetchImpl?: typeof fetch } = { timeoutMs: DEFAULT_INGEST_TIMEOUT_MS },
): Promise<unknown> {
  const fetchImpl = options.fetchImpl ?? fetch
  const body = JSON.stringify(payload)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), Math.max(1, options.timeoutMs))
  try {
    const first = await fetchImpl(ingestUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body,
      redirect: 'manual',
      signal: controller.signal,
    })
    let response = first
    if ([301, 302, 303, 307, 308].includes(first.status)) {
      const location = first.headers.get('location')
      if (!location) throw new Error('crm_ingest_missing_redirect')
      // Apps Script: consume the echo URL with GET (POST already applied).
      response = await fetchImpl(location, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        redirect: 'follow',
        signal: controller.signal,
      })
    }
    const text = await response.text()
    try {
      return JSON.parse(text) as unknown
    } catch {
      throw new Error(`crm_ingest_non_json httpStatus=${response.status}`)
    }
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw new CrmTimeoutError()
    throw error
  } finally {
    clearTimeout(timer)
  }
}

export function createCrmIngestClient(
  env: CrmEnv = process.env,
  options: { fetchImpl?: typeof fetch } = {},
): CrmIngestClient {
  const config = resolveCrmConfig(env)
  if (!config.enabled) throw new Error(`CRM ingest disabled: ${config.reason}`)
  const { ingestUrl, ingestSecret } = config
  return {
    async postRow(row, postOptions) {
      const values = ensureCrmRowWidth(row)
      if (values.length !== CRM_RAW_ENQUIRIES_COLUMN_COUNT) {
        return { ok: false, error: 'invalid_row_width' }
      }
      const raw = await fetchCrmIngestJson(
        ingestUrl,
        { token: ingestSecret, row: values },
        { timeoutMs: postOptions?.timeoutMs ?? DEFAULT_INGEST_TIMEOUT_MS, fetchImpl: options.fetchImpl },
      )
      return parseCrmIngestServiceResponse(raw)
    },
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

export class CrmTimeoutError extends Error {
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
  const ctx = await deadline.race(
    api.getEnquiryColumnA(
      { spreadsheetId, sheetTab },
      { timeout: deadline.remaining() },
    ),
  )
  const matches: number[] = []
  for (const [rowNumber, value] of ctx.columnA) {
    if (rowNumber > 1 && value === enquiryId) matches.push(rowNumber)
  }
  return matches.sort((a, b) => a - b)
}

export type CrmAppendResult =
  | { status: 'appended'; rowNumber: number }
  | { status: 'duplicate'; rowNumber?: number }
  | { status: 'rejected'; error: string }

/**
 * Shared CRM write primitive for live ingest, backfill and future sources.
 * Posts one complete 33-field row to the LockService Apps Script ingest endpoint.
 * Never falls back to direct Google Sheets writes.
 */
export async function writeCrmRawEnquiryRow(
  client: CrmIngestClient,
  row: CrmCellValue[],
  options: { timeoutMs?: number; expectedEnquiryId?: string } = {},
): Promise<CrmAppendResult> {
  const values = ensureCrmRowWidth(row)
  const enquiryId =
    options.expectedEnquiryId ?? String(values[0] ?? '').trim()
  const result = await client.postRow(values, { timeoutMs: options.timeoutMs })
  if (!result.ok) return { status: 'rejected', error: result.error }
  if (enquiryId && result.enquiry_id !== enquiryId) {
    return {
      status: 'rejected',
      error: `enquiry_id_mismatch expected=${enquiryId} got=${result.enquiry_id}`,
    }
  }
  if (result.status === 'duplicate') {
    return { status: 'duplicate', rowNumber: result.row }
  }
  return { status: 'appended', rowNumber: result.row }
}

/** @deprecated Prefer writeCrmRawEnquiryRow — posts a single row via the ingest service. */
export async function writeCrmRawEnquiryRows(
  client: CrmIngestClient,
  rows: CrmCellValue[][],
  options: { timeoutMs?: number } = {},
): Promise<CrmAppendResult[]> {
  const out: CrmAppendResult[] = []
  for (const row of rows) {
    out.push(await writeCrmRawEnquiryRow(client, row, { timeoutMs: options.timeoutMs }))
  }
  return out
}

/** Post one CRM record through the LockService ingest service. */
export async function appendCrmRawEnquiry(
  client: CrmIngestClient,
  record: CrmRawEnquiryRecord,
  timeoutMs: number = DEFAULT_INGEST_TIMEOUT_MS,
): Promise<CrmAppendResult> {
  try {
    return await writeCrmRawEnquiryRow(client, crmRecordToRow(record), {
      timeoutMs,
      expectedEnquiryId: record.enquiry_id,
    })
  } catch (error) {
    if (!(error instanceof CrmTimeoutError)) throw error
    // Ambiguous timeout: the service may already have committed under LockService.
    // Never POST the same row again from this call — return timeout to the safe wrapper.
    throw error
  }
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
  createIngestClient?: (env: CrmEnv) => CrmIngestClient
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

    const client = (input.createIngestClient ?? createCrmIngestClient)(env)
    const record = buildCrmRawEnquiryRecord(input.payload, input.lead)
    const result = await appendCrmRawEnquiry(
      client,
      record,
      input.timeoutMs ?? DEFAULT_INGEST_TIMEOUT_MS,
    )
    if (result.status === 'appended') {
      console.info(
        `${LOG} ingest appended tab=${JSON.stringify(config.sheetTab)} row=${result.rowNumber} enquiryId=${enquiryId}`,
      )
    } else if (result.status === 'duplicate') {
      console.info(
        `${LOG} ingest duplicate tab=${JSON.stringify(config.sheetTab)}${result.rowNumber != null ? ` row=${result.rowNumber}` : ''} enquiryId=${enquiryId}`,
      )
    } else {
      // Service rejected the write — never fall back to Sheets.
      console.error(
        `${LOG} ingest rejected error=${result.error} tab=${JSON.stringify(config.sheetTab)} enquiryId=${enquiryId}`,
      )
    }
    return result
  } catch (error) {
    if (error instanceof CrmTimeoutError) {
      // Ambiguous: LockService may have committed. Do not POST again from this callback.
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
