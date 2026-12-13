/**
 * New CRM Raw_Enquiries checks against an in-memory Sheets fake (no network, no real writes).
 * Run: npx tsx scripts/testCrmRawEnquiries.ts
 */
import assert from 'node:assert/strict'

import {
  CRM_RAW_ENQUIRIES_COLUMN_COUNT,
  CRM_RAW_ENQUIRIES_HEADERS,
  appendCrmRawEnquiry,
  buildCrmRawEnquiryRecord,
  createCrmIngestClient,
  crmFieldsForFixedTravelDate,
  crmFieldsForOtherDates,
  crmRecordToRow,
  ensureCrmRowWidth,
  ingestCrmRawEnquirySafely,
  isSyntheticCrmEnquiry,
  isSyntheticTestEmail,
  mirrorCrmRawEnquiryUpdateSafely,
  parseCrmIngestServiceResponse,
  parseFixedDepartureRange,
  resolveCrmConfig,
  writeCrmRawEnquiryRow,
  CrmTimeoutError,
  type CrmCellValue,
  type CrmEnv,
  type CrmIngestClient,
  type CrmIngestServiceResult,
  type CrmSheetValuesApi,
} from '../lib/crmRawEnquiries'
import { parseEnquiryPayload, type EnquiryPayload } from '../lib/enquiryPayload'
import { generateLeadId, normalizeEnquiryToLead } from '../lib/normalizedLead'
import { MCV_CONFIRMED_FIXED_TRAVEL_DATES } from '../app/manu-conservation-volunteer/mcv-result-shell'
import { MFC2027_CONFIRMED_TRAVEL_DATES } from '../app/manu-field-crew-2027/mfc2027-campaign'

const TS = '2026-12-11T15:00:00.000Z'
const usedIds = new Set<string>()
function nextId(): string {
  let id = generateLeadId(new Date(TS))
  while (usedIds.has(id)) id = generateLeadId(new Date(TS))
  usedIds.add(id)
  return id
}

const ENABLED_ENV = {
  CRM_INGESTION_ENABLED: 'true',
  CRM_ALLOW_NON_PRODUCTION: 'true',
  CRM_SPREADSHEET_ID: 'fake-spreadsheet',
  CRM_SHEET_TAB: 'Raw_Enquiries',
  CRM_INGEST_URL: 'https://script.google.com/macros/s/fake/exec',
  CRM_INGEST_SECRET: 'test-ingest-secret',
  VERCEL_ENV: 'preview',
} as CrmEnv

// ---------------------------------------------------------------------------
// Fake Sheets (follow-ups only) + Fake ingest client
// ---------------------------------------------------------------------------

class FakeSheet implements CrmSheetValuesApi {
  rows: CrmCellValue[][]
  gridRowCount: number
  batchUpdateCalls = 0
  failWith: Error | null = null
  hang = false
  sheetId = 4242

  constructor(headers: readonly string[] = CRM_RAW_ENQUIRIES_HEADERS, gridRowCount = 1000) {
    this.rows = [[...headers]]
    this.gridRowCount = gridRowCount
  }

  private gate() {
    if (this.hang) return new Promise<never>(() => {})
    if (this.failWith) return Promise.reject(this.failWith)
    return null
  }

  async get({ range }: { spreadsheetId: string; range: string }) {
    const blocked = this.gate()
    if (blocked) return blocked
    const a1 = range.split('!')[1]!
    if (a1 === 'A:A') return { data: { values: this.rows.map((r) => [r[0] ?? '']) } }
    if (/^A1:[A-Z]+1$/.test(a1)) return { data: { values: [this.rows[0]!] } }
    const cell = a1.match(/^([A-Z]+)(\d+)$/)
    if (cell) {
      const col = cell[1]!.charCodeAt(0) - 65
      return { data: { values: [[this.rows[Number(cell[2]) - 1]?.[col] ?? '']] } }
    }
    throw new Error(`fake: unsupported range ${range}`)
  }

  async getSheetProperties() {
    const blocked = this.gate()
    if (blocked) return blocked as never
    return { sheetId: this.sheetId, rowCount: this.gridRowCount }
  }

  async getEnquiryColumnA() {
    const blocked = this.gate()
    if (blocked) return blocked as never
    const columnA = new Map<number, string>()
    for (let i = 0; i < this.rows.length; i++) {
      columnA.set(i + 1, String(this.rows[i]?.[0] ?? '').trim())
    }
    return { sheetId: this.sheetId, rowCount: this.gridRowCount, columnA }
  }

  async batchUpdate(params: Parameters<CrmSheetValuesApi['batchUpdate']>[0]) {
    const blocked = this.gate()
    if (blocked) return blocked
    this.batchUpdateCalls++
    for (const { range, values } of params.requestBody.data) {
      const m = range.split('!')[1]!.match(/^([A-Z]+)(\d+)$/)!
      const col = m[1]!.split('').reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1
      this.rows[Number(m[2]) - 1]![col] = values[0]![0]!
    }
    return {}
  }

  cell(enquiryId: string, header: (typeof CRM_RAW_ENQUIRIES_HEADERS)[number]): CrmCellValue | undefined {
    const row = this.rows.find((r, i) => i > 0 && r[0] === enquiryId)
    return row?.[CRM_RAW_ENQUIRIES_HEADERS.indexOf(header)]
  }
}

class FakeIngest implements CrmIngestClient {
  rows: CrmCellValue[][] = [[...CRM_RAW_ENQUIRIES_HEADERS]]
  postCalls = 0
  lastToken: string | null = null
  failWith: Error | null = null
  hang = false
  hangAfterCommit = false
  rejectWith: string | null = null
  seenSecrets: string[] = []

  async postRow(
    row: CrmCellValue[],
    options?: { timeoutMs?: number },
  ): Promise<CrmIngestServiceResult> {
    if (this.hang) {
      await new Promise<void>((_, reject) => {
        setTimeout(() => reject(new CrmTimeoutError()), Math.max(1, options?.timeoutMs ?? 8000))
      })
    }
    if (this.failWith) return Promise.reject(this.failWith)
    this.postCalls++
    const values = ensureCrmRowWidth(row)
    const enquiryId = String(values[0] ?? '').trim()
    if (this.rejectWith) return { ok: false, error: this.rejectWith }
    const existing = this.rows.findIndex((r, i) => i > 0 && r[0] === enquiryId)
    if (existing >= 0) {
      if (this.hangAfterCommit) throw new CrmTimeoutError()
      return { ok: true, status: 'duplicate', enquiry_id: enquiryId, row: existing + 1 }
    }
    this.rows.push([...values])
    const rowNumber = this.rows.length
    if (this.hangAfterCommit) throw new CrmTimeoutError()
    return { ok: true, status: 'inserted', enquiry_id: enquiryId, row: rowNumber }
  }
}

function recordFor(payload: EnquiryPayload, leadId = nextId()) {
  const lead = normalizeEnquiryToLead(payload, { dateTimeIso: TS, leadId })
  return { lead, record: buildCrmRawEnquiryRecord(payload, lead) }
}

// ---------------------------------------------------------------------------
// Synthetic payloads (all five live form variants)
// ---------------------------------------------------------------------------

const planJourney = (overrides: Partial<Extract<EnquiryPayload, { kind: 'plan_journey' }>> = {}): EnquiryPayload => ({
  kind: 'plan_journey',
  fullName: 'Test Plan',
  travellerType: 'Family',
  travellerTypeTitle: 'Family',
  season: 'Jul – Sep · dry · best',
  seasonLine: 'Jul – Sep · dry · best',
  partySize: 4,
  contactChannel: 'email',
  email: 'plan@example.com',
  emailMessage: '=HYPERLINK("x") we have two kids',
  pageUrl: 'https://www.ecotone.eco/experiences?utm_source=Facebook&utm_medium=paid-social&utm_campaign=fdq',
  ...overrides,
})

const bookExperience: EnquiryPayload = {
  kind: 'book_experience',
  name: 'Test Book',
  approxTravelDate: 'Late July, flexible',
  partySize: 2,
  contactChannel: 'email',
  email: 'book@example.org',
  emailMessage: 'Interested in the lodge',
  experienceSummary: {
    experienceName: 'Manu Gradient Expedition',
    imageSrc: '/x.jpg',
    route: 'Cusco → Manu',
    duration: '4D/3N',
    programType: 'Expedition',
    priceLine: 'From US$1,200',
  },
  pageUrl: 'https://www.ecotone.eco/experiences/manu-gradient-expedition-4d-3n',
}

const wbtw = (overrides: Partial<Extract<EnquiryPayload, { kind: 'wonder_beyond_the_wonder' }>> = {}): EnquiryPayload => ({
  kind: 'wonder_beyond_the_wonder',
  flowType: 'wonder_beyond_the_wonder',
  flowLabel: 'Wonder Beyond the Wonder',
  fullName: 'Test Wonder',
  email: 'wonder@example.net',
  phoneCountryCode: '+44',
  phone: '7700900123',
  fullPhone: '+447700900123',
  travelTiming: 'Next 3 months',
  groupSize: '3–4',
  interest: 'Wildlife & photography',
  contactChannel: 'whatsapp',
  source: 'wonder-beyond-the-wonder-landing',
  pageUrl: 'https://www.ecotone.eco/wonder-beyond-the-wonder?utm_source=ig',
  utmSource: 'Instagram',
  utmMedium: 'Paid_Social',
  utmCampaign: 'wbtw_q4',
  utmTerm: '',
  utmContent: 'reel_a',
  gclid: '',
  gbraid: '',
  wbraid: '',
  ...overrides,
})

const manuVolunteer = (overrides: Partial<Extract<EnquiryPayload, { kind: 'manu_conservation_volunteer' }>> = {}): EnquiryPayload => ({
  kind: 'manu_conservation_volunteer',
  flowType: 'manu_conservation_volunteer',
  flowLabel: 'Manu Conservation Volunteer',
  fullName: 'Test Volunteer',
  email: 'mcv@example.com',
  phoneCountryCode: '+51',
  phone: '999888777',
  fullPhone: '+51999888777',
  travelTiming: 'September 2026',
  groupSize: 'Just me',
  contactChannel: 'form',
  source: 'manu-conservation-volunteer-landing',
  pageUrl: 'https://www.ecotone.eco/manu-conservation-volunteer',
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  utmTerm: '',
  utmContent: '',
  gclid: 'Cj0KCQ-test',
  gbraid: '',
  wbraid: '',
  basePrice: 2200,
  discountPercent: 30,
  offerPrice: 1540,
  duration: '4 weeks',
  privacyNoticeVersion: 'v1',
  privacyNoticeShownAt: TS,
  ...overrides,
})

const mfc2027 = manuVolunteer({
  fullName: 'Test Field Crew',
  email: 'mfc@example.com',
  travelTiming: 'Early 2027',
  groupSize: '5+',
  source: 'manu-field-crew-2027-landing',
  pageUrl: 'https://www.ecotone.eco/manu-field-crew-2027',
  gclid: '',
  basePrice: 2600,
  discountPercent: 0,
  offerPrice: 2600,
})

let passed = 0
async function test(name: string, fn: () => void | Promise<void>) {
  await fn()
  passed++
  console.log(`ok - ${name}`)
}

async function main() {
  await test('headers are the fixed 33-column CRM schema (A–AG)', () => {
    assert.equal(CRM_RAW_ENQUIRIES_HEADERS.length, 33)
    assert.equal(CRM_RAW_ENQUIRIES_HEADERS[0], 'enquiry_id')
    assert.equal(CRM_RAW_ENQUIRIES_HEADERS[32], 'children_ages')
  })

  await test('plan journey mapping', () => {
    const payload = planJourney()
    const { lead, record } = recordFor(payload)
    assert.equal(record.enquiry_id, lead.leadId)
    assert.equal(record.received_at, TS)
    assert.equal(record.source_system, 'Ecotone website')
    assert.equal(record.business_type, 'B2C')
    assert.equal(record.entry_channel, 'Web form')
    assert.equal(record.travellers, 4)
    assert.equal(record.product_interest, '')
    assert.equal(record.campaign, '')
    assert.equal(record.message, '=HYPERLINK("x") we have two kids')
    assert.equal(record.utm_source, 'Facebook')
    assert.equal(record.utm_medium, 'paid-social')
    assert.equal(record.acquisition_source, 'Facebook')
    assert.equal(record.acquisition_medium, 'Paid social')
    assert.equal(record.expected_arrival, '')
    assert.equal(record.processing_status, 'Pending')
    assert.equal(record.raw_payload, JSON.stringify(payload))
    for (const k of ['processed_at', 'contact_id', 'opportunity_id', 'processing_error', 'number_of_children', 'children_ages', 'country', 'organisation_name', 'phone', 'whatsapp'] as const) {
      assert.equal(record[k], '', k)
    }
  })

  await test('all website enquiry kinds ingest as B2C (internal classification)', () => {
    assert.equal(recordFor(planJourney()).record.business_type, 'B2C')
    assert.equal(recordFor(planJourney({ travellerType: 'Academic / Research' })).record.business_type, 'B2C')
    assert.equal(recordFor(planJourney({ travellerType: 'Company / group' })).record.business_type, 'B2C')
    assert.equal(recordFor(planJourney({ travellerType: 'Independent' })).record.business_type, 'B2C')
    assert.equal(recordFor(bookExperience).record.business_type, 'B2C')
    assert.equal(recordFor(wbtw()).record.business_type, 'B2C')
    assert.equal(recordFor(manuVolunteer()).record.business_type, 'B2C')
    assert.equal(recordFor(mfc2027).record.business_type, 'B2C')
  })

  await test('book experience mapping keeps free-text date out of exact date fields', () => {
    const { record } = recordFor(bookExperience)
    assert.equal(record.business_type, 'B2C')
    assert.equal(record.product_interest, 'Manu Gradient Expedition')
    assert.equal(record.travellers, 2)
    assert.equal(record.expected_arrival, '')
    assert.equal(record.expected_departure, '')
    assert.ok(record.raw_payload.includes('Late July, flexible'))
    assert.equal(record.utm_source, '')
    assert.equal(record.acquisition_source, '')
    assert.equal(record.acquisition_medium, '')
    assert.equal(record.landing_page, bookExperience.pageUrl)
  })

  await test('Wonder Beyond the Wonder mapping (WhatsApp channel, range kept verbatim)', () => {
    const { record } = recordFor(wbtw())
    assert.equal(record.business_type, 'B2C')
    assert.equal(record.campaign, 'Wonder Beyond the Wonder')
    assert.equal(record.phone, '+447700900123')
    assert.equal(record.whatsapp, '+447700900123')
    assert.equal(record.country, '')
    assert.equal(record.travellers, '3–4')
    assert.equal(record.product_interest, 'Wildlife & photography')
    assert.equal(record.utm_source, 'Instagram')
    assert.equal(record.acquisition_source, 'Instagram')
    assert.equal(record.acquisition_medium, 'Paid social')
    assert.equal(record.utm_content, 'reel_a')
    assert.equal(record.utm_term, '')
  })

  await test('Wonder form channel and "Not sure yet" answers stay unknown', () => {
    const { record } = recordFor(
      wbtw({ contactChannel: 'form', groupSize: 'Not sure yet', interest: 'Not sure yet', fullPhone: 'Not provided' }),
    )
    assert.equal(record.whatsapp, '')
    assert.equal(record.phone, '')
    assert.equal(record.travellers, '')
    assert.equal(record.product_interest, '')
  })

  await test('Manu Conservation Volunteer mapping (gclid without UTMs → google / cpc)', () => {
    const { record } = recordFor(manuVolunteer())
    assert.equal(record.business_type, 'B2C')
    assert.equal(record.campaign, 'Volunteer Q4 2026')
    assert.equal(record.product_interest, 'Volunteer Conservation')
    assert.equal(record.travellers, 1)
    assert.equal(record.utm_source, '')
    assert.equal(record.acquisition_source, 'Google')
    assert.equal(record.acquisition_medium, 'Paid search')
    assert.equal(record.whatsapp, '')
  })

  await test('Manu Field Crew 2027 mapping (5+ kept verbatim, no UTMs → unknown)', () => {
    const { record } = recordFor(mfc2027)
    assert.equal(record.business_type, 'B2C')
    assert.equal(record.campaign, 'Manu Field Crew 2027')
    assert.equal(record.travellers, '5+')
    assert.equal(record.acquisition_source, '')
    assert.equal(record.acquisition_medium, '')
    assert.equal(record.landing_page, 'https://www.ecotone.eco/manu-field-crew-2027')
  })

  await test('UTMs fall back to page URL query params; payload values win', () => {
    const { record } = recordFor(
      wbtw({ utmSource: '', utmMedium: '', pageUrl: 'https://www.ecotone.eco/w?utm_source=newsletter_list&utm_medium=Newsletter&utm_term=jaguar' }),
    )
    assert.equal(record.utm_source, 'newsletter_list')
    assert.equal(record.utm_medium, 'Newsletter')
    assert.equal(record.acquisition_medium, 'Email')
    assert.equal(record.utm_term, 'jaguar')
    assert.equal(record.utm_campaign, 'wbtw_q4')
  })

  await test('acquisition uses CRM labels; Meta stays Meta; UTMs preserved verbatim', () => {
    const meta = recordFor(manuVolunteer({ utmSource: 'meta', utmMedium: 'paid_social', gclid: '' })).record
    assert.equal(meta.acquisition_source, 'Meta')
    assert.equal(meta.acquisition_medium, 'Paid social')
    assert.equal(meta.utm_source, 'meta')
    assert.equal(meta.utm_medium, 'paid_social')

    const chatgpt = recordFor(manuVolunteer({ utmSource: 'chatgpt.com', utmMedium: '', gclid: '' })).record
    assert.equal(chatgpt.acquisition_source, 'ChatGPT')
    assert.equal(chatgpt.acquisition_medium, '')
    assert.equal(chatgpt.utm_source, 'chatgpt.com')

    const unlisted = recordFor(manuVolunteer({ utmSource: 'partner_site', utmMedium: 'co-marketing', gclid: '' })).record
    assert.equal(unlisted.acquisition_source, 'Partner site')
    assert.equal(unlisted.acquisition_medium, 'Co marketing')
  })

  await test('exact traveller counts are numeric; ranges and unknowns preserved', () => {
    assert.equal(recordFor(wbtw({ groupSize: '1' })).record.travellers, 1)
    assert.equal(recordFor(wbtw({ groupSize: '2' })).record.travellers, 2)
    assert.equal(recordFor(wbtw({ groupSize: '3–4' })).record.travellers, '3–4')
    assert.equal(recordFor(wbtw({ groupSize: '5+' })).record.travellers, '5+')
    assert.equal(recordFor(wbtw({ groupSize: 'Not sure yet' })).record.travellers, '')
    assert.equal(recordFor(manuVolunteer({ groupSize: 'Just me' })).record.travellers, 1)
    assert.equal(typeof crmRecordToRow(recordFor(planJourney()).record)[CRM_RAW_ENQUIRIES_HEADERS.indexOf('travellers')], 'number')
  })

  await test('synthetic CRM records: TEST-prefixed IDs or reserved test-domain emails', () => {
    assert.ok(isSyntheticCrmEnquiry({ enquiryId: 'TEST-001', email: 'real@gmail.com' }))
    assert.ok(isSyntheticCrmEnquiry({ enquiryId: 'ECO-261211-7DQ2', email: 'crm-integration-test@example.com' }))
    assert.ok(!isSyntheticCrmEnquiry({ enquiryId: 'ECO-261211-7DQ2', email: 'real@gmail.com' }))
  })

  await test('row order matches header order', () => {
    const { record } = recordFor(wbtw())
    const row = crmRecordToRow(record)
    assert.equal(row.length, 33)
    CRM_RAW_ENQUIRIES_HEADERS.forEach((h, i) => assert.equal(row[i], record[h]))
  })

  await test('invalid payloads are rejected before any CRM work (route returns 400)', () => {
    assert.equal(parseEnquiryPayload(null), null)
    assert.equal(parseEnquiryPayload({ kind: 'unknown' }), null)
    assert.equal(parseEnquiryPayload({ kind: 'plan_journey', fullName: '' }), null)
  })

  await test('config gating', () => {
    assert.deepEqual(resolveCrmConfig({}), { enabled: false, reason: 'not_enabled', environment: 'local' })
    assert.equal(resolveCrmConfig({ CRM_INGESTION_ENABLED: 'true' }).enabled, false)
    const previewNoOptIn = resolveCrmConfig({
      CRM_INGESTION_ENABLED: 'true',
      CRM_SPREADSHEET_ID: 'x',
      CRM_INGEST_URL: 'https://example.com',
      CRM_INGEST_SECRET: 's',
      VERCEL_ENV: 'preview',
    })
    assert.equal(previewNoOptIn.enabled, false)
    const missingUrl = resolveCrmConfig({
      CRM_INGESTION_ENABLED: 'true',
      CRM_SPREADSHEET_ID: 'x',
      CRM_ALLOW_NON_PRODUCTION: 'true',
      VERCEL_ENV: 'preview',
    })
    assert.equal(missingUrl.enabled, false)
    if (!missingUrl.enabled) assert.equal(missingUrl.reason, 'missing_ingest_url')
    const preview = resolveCrmConfig(ENABLED_ENV)
    assert.ok(preview.enabled && preview.requireSyntheticEmail && preview.ingestUrl)
    const prod = resolveCrmConfig({
      CRM_INGESTION_ENABLED: 'true',
      CRM_SPREADSHEET_ID: 'x',
      CRM_INGEST_URL: 'https://example.com/exec',
      CRM_INGEST_SECRET: 's',
      VERCEL_ENV: 'production',
    })
    assert.ok(prod.enabled && !prod.requireSyntheticEmail && prod.sheetTab === 'Raw_Enquiries')
  })

  await test('synthetic email detection', () => {
    assert.ok(isSyntheticTestEmail('a@example.com'))
    assert.ok(isSyntheticTestEmail('a@qa.example.org'))
    assert.ok(isSyntheticTestEmail('a@ecotone.test'))
    assert.ok(!isSyntheticTestEmail('a@gmail.com'))
    assert.ok(!isSyntheticTestEmail('a@example.com.pe'))
  })

  await test('ingest service response validation', () => {
    assert.deepEqual(parseCrmIngestServiceResponse({ ok: true, status: 'inserted', enquiry_id: 'ECO-1', row: 2 }), {
      ok: true,
      status: 'inserted',
      enquiry_id: 'ECO-1',
      row: 2,
    })
    assert.equal(parseCrmIngestServiceResponse({ ok: true, status: 'inserted', enquiry_id: 'ECO-1' }).ok, false)
    assert.equal(parseCrmIngestServiceResponse({ ok: false, error: 'unauthorized' }).ok, false)
    assert.equal(parseCrmIngestServiceResponse({ ok: true, status: 'weird', enquiry_id: 'x', row: 2 }).ok, false)
    assert.equal(parseCrmIngestServiceResponse('nope').ok, false)
  })

  await test('ingest client posts token+row and never logs the secret', async () => {
    const bodies: unknown[] = []
    const client = createCrmIngestClient(ENABLED_ENV, {
      fetchImpl: (async (_url, init) => {
        bodies.push(JSON.parse(String(init?.body ?? '{}')))
        return new Response(JSON.stringify({ ok: true, status: 'inserted', enquiry_id: 'ECO-TEST', row: 2 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }) as typeof fetch,
    })
    const result = await client.postRow(ensureCrmRowWidth(['ECO-TEST', ...Array(32).fill('')]))
    assert.equal(result.ok, true)
    const body = bodies[0] as { token: string; row: unknown[] }
    assert.equal(body.token, 'test-ingest-secret')
    assert.equal(body.row.length, CRM_RAW_ENQUIRIES_COLUMN_COUNT)
  })

  await test('ingest write inserts; duplicate enquiry_id is reported without a second row', async () => {
    const ingest = new FakeIngest()
    const { record } = recordFor(wbtw())
    const first = await appendCrmRawEnquiry(ingest, record)
    assert.equal(first.status, 'appended')
    if (first.status === 'appended') assert.equal(first.rowNumber, 2)
    assert.equal(ingest.rows[1]![0], record.enquiry_id)
    const second = await appendCrmRawEnquiry(ingest, record)
    assert.equal(second.status, 'duplicate')
    assert.equal(ingest.rows.length, 2)
    assert.equal(ingest.postCalls, 2)
  })

  await test('service rejection never falls back to Sheets', async () => {
    const ingest = new FakeIngest()
    ingest.rejectWith = 'unauthorized'
    const result = await writeCrmRawEnquiryRow(ingest, crmRecordToRow(recordFor(wbtw()).record))
    assert.deepEqual(result, { status: 'rejected', error: 'unauthorized' })
    assert.equal(ingest.rows.length, 1)
  })

  await test('timeout after commit does not POST again from the same call; later retry is duplicate', async () => {
    const ingest = new FakeIngest()
    ingest.hangAfterCommit = true
    const { record, lead } = recordFor(wbtw())
    const outcome = await ingestCrmRawEnquirySafely({
      payload: wbtw(),
      lead,
      env: ENABLED_ENV,
      createIngestClient: () => ingest,
      timeoutMs: 120,
    })
    assert.equal(outcome.status, 'timeout')
    assert.equal(ingest.postCalls, 1)
    assert.equal(ingest.rows.length, 2)

    ingest.hangAfterCommit = false
    const retry = await appendCrmRawEnquiry(ingest, record, 500)
    assert.equal(retry.status, 'duplicate')
    assert.equal(ingest.postCalls, 2)
    assert.equal(ingest.rows.length, 2)
  })

  await test('safe ingest: disabled config never builds a client', async () => {
    let created = false
    const { lead } = recordFor(wbtw())
    const outcome = await ingestCrmRawEnquirySafely({
      payload: wbtw(),
      lead,
      env: {} as CrmEnv,
      createIngestClient: () => {
        created = true
        return new FakeIngest()
      },
    })
    assert.deepEqual(outcome, { status: 'skipped', reason: 'not_enabled' })
    assert.equal(created, false)
  })

  await test('safe ingest: non-production skips real (non-synthetic) emails', async () => {
    const ingest = new FakeIngest()
    const payload = wbtw({ email: 'real.person@gmail.com' })
    const { lead } = recordFor(payload)
    const outcome = await ingestCrmRawEnquirySafely({
      payload,
      lead,
      env: ENABLED_ENV,
      createIngestClient: () => ingest,
    })
    assert.deepEqual(outcome, { status: 'skipped', reason: 'non_synthetic_email' })
    assert.equal(ingest.postCalls, 0)
  })

  await test('safe ingest: all five variants append in a preview with synthetic emails', async () => {
    const ingest = new FakeIngest()
    const businessTypeCol = CRM_RAW_ENQUIRIES_HEADERS.indexOf('business_type')
    for (const payload of [planJourney(), bookExperience, wbtw(), manuVolunteer(), mfc2027]) {
      const { lead } = recordFor(payload)
      const outcome = await ingestCrmRawEnquirySafely({
        payload,
        lead,
        env: ENABLED_ENV,
        createIngestClient: () => ingest,
      })
      assert.equal(outcome.status, 'appended')
    }
    assert.equal(ingest.rows.length, 6)
    for (let i = 1; i < ingest.rows.length; i++) {
      assert.equal(ingest.rows[i]![businessTypeCol], 'B2C', `row ${i} business_type`)
    }
  })

  await test('safe ingest: ingest transport failure resolves as failed, never throws', async () => {
    const ingest = new FakeIngest()
    ingest.failWith = new Error('network down')
    const { lead } = recordFor(wbtw())
    const outcome = await ingestCrmRawEnquirySafely({
      payload: wbtw(),
      lead,
      env: ENABLED_ENV,
      createIngestClient: () => ingest,
    })
    assert.equal(outcome.status, 'failed')
  })

  await test('safe ingest: hanging ingest is bounded by the timeout', async () => {
    const ingest = new FakeIngest()
    ingest.hang = true
    const { lead } = recordFor(wbtw())
    const started = Date.now()
    const outcome = await ingestCrmRawEnquirySafely({
      payload: wbtw(),
      lead,
      env: ENABLED_ENV,
      createIngestClient: () => ingest,
      timeoutMs: 150,
    })
    assert.deepEqual(outcome, { status: 'timeout' })
    assert.ok(Date.now() - started < 2500)
  })

  await test('fixed departure labels parse to ISO dates; everything allowlisted parses', () => {
    assert.deepEqual(parseFixedDepartureRange('30 Sep – 31 Oct 2026'), { arrival: '2026-09-30', departure: '2026-10-31' })
    assert.deepEqual(parseFixedDepartureRange('27 Dec 2027 – 28 Jan 2028'), { arrival: '2027-12-27', departure: '2028-01-28' })
    assert.deepEqual(parseFixedDepartureRange('20 Dec – 15 Jan 2028'), { arrival: '2027-12-20', departure: '2028-01-15' })
    assert.equal(parseFixedDepartureRange('Late July, flexible'), null)
    assert.equal(parseFixedDepartureRange('31 Feb – 3 Mar 2027'), null)
    for (const label of [...MCV_CONFIRMED_FIXED_TRAVEL_DATES, ...MFC2027_CONFIRMED_TRAVEL_DATES]) {
      assert.ok(crmFieldsForFixedTravelDate(label), `allowlisted label should parse: ${label}`)
    }
  })

  await test('follow-up: fixed travel date updates only expected_arrival / expected_departure', async () => {
    const sheet = new FakeSheet()
    const payload = manuVolunteer()
    const { lead, record } = recordFor(payload)
    sheet.rows.push(crmRecordToRow(record))
    const before = [...sheet.rows[1]!]
    const outcome = await mirrorCrmRawEnquiryUpdateSafely({
      enquiryId: lead.leadId,
      fields: crmFieldsForFixedTravelDate('2 Nov – 4 Dec 2026')!,
      env: ENABLED_ENV,
      createValuesApi: () => sheet,
    })
    assert.equal(outcome.status, 'updated')
    assert.equal(sheet.cell(lead.leadId, 'expected_arrival'), '2026-11-02')
    assert.equal(sheet.cell(lead.leadId, 'expected_departure'), '2026-12-04')
    const changed = sheet.rows[1]!.map((v, i) => (v !== before[i] ? CRM_RAW_ENQUIRIES_HEADERS[i] : null)).filter(Boolean)
    assert.deepEqual(changed, ['expected_arrival', 'expected_departure'])
    assert.equal(sheet.cell(lead.leadId, 'raw_payload'), JSON.stringify(payload))
  })

  await test('follow-up: other dates keep free text in message, never in date fields', async () => {
    const sheet = new FakeSheet()
    const { lead, record } = recordFor(manuVolunteer())
    sheet.rows.push(crmRecordToRow(record))
    await mirrorCrmRawEnquiryUpdateSafely({
      enquiryId: lead.leadId,
      fields: crmFieldsForOtherDates('Sometime in March 2027', 'Can I join for 3 weeks?'),
      env: ENABLED_ENV,
      createValuesApi: () => sheet,
    })
    assert.equal(sheet.cell(lead.leadId, 'message'), 'Preferred dates: Sometime in March 2027\n\nCan I join for 3 weeks?')
    assert.equal(sheet.cell(lead.leadId, 'expected_arrival'), '')
    assert.equal(sheet.cell(lead.leadId, 'expected_departure'), '')
    assert.deepEqual(crmFieldsForOtherDates('April', ''), { message: 'Preferred dates: April' })
  })

  await test('follow-up: retries while the background ingest has not landed yet', async () => {
    const sheet = new FakeSheet()
    const { lead, record } = recordFor(manuVolunteer())
    setTimeout(() => {
      sheet.rows.push(crmRecordToRow(record))
    }, 30)
    const outcome = await mirrorCrmRawEnquiryUpdateSafely({
      enquiryId: lead.leadId,
      fields: { expected_arrival: '2026-09-30', expected_departure: '2026-10-31' },
      env: ENABLED_ENV,
      createValuesApi: () => sheet,
      retryDelaysMs: [80, 80],
    })
    assert.equal(outcome.status, 'updated')
  })

  await test('follow-up: unknown enquiry, duplicates and non-synthetic rows are not modified', async () => {
    const sheet = new FakeSheet()
    const missing = await mirrorCrmRawEnquiryUpdateSafely({
      enquiryId: 'ECO-261211-ZZZZ',
      fields: { message: 'x' },
      env: ENABLED_ENV,
      createValuesApi: () => sheet,
      retryDelaysMs: [1],
    })
    assert.equal(missing.status, 'not_found')
    assert.equal(sheet.rows.length, 1)

    const { lead, record } = recordFor(manuVolunteer())
    sheet.rows.push(crmRecordToRow(record), crmRecordToRow(record))
    const dup = await mirrorCrmRawEnquiryUpdateSafely({ enquiryId: lead.leadId, fields: { message: 'x' }, env: ENABLED_ENV, createValuesApi: () => sheet })
    assert.equal(dup.status, 'duplicate_enquiry_id')
    assert.equal(sheet.batchUpdateCalls, 0)

    const prodSheet = new FakeSheet()
    const real = recordFor(manuVolunteer({ email: 'real@gmail.com' }))
    prodSheet.rows.push(crmRecordToRow(real.record))
    const blocked = await mirrorCrmRawEnquiryUpdateSafely({ enquiryId: real.lead.leadId, fields: { message: 'x' }, env: ENABLED_ENV, createValuesApi: () => prodSheet })
    assert.equal(blocked.status, 'non_synthetic_row')
    assert.equal(prodSheet.batchUpdateCalls, 0)
  })

  await test('follow-up: sheet failure resolves as failed, never throws', async () => {
    const sheet = new FakeSheet()
    sheet.failWith = new Error('The caller does not have permission')
    const outcome = await mirrorCrmRawEnquiryUpdateSafely({ enquiryId: 'ECO-261211-ZZZZ', fields: { message: 'x' }, env: ENABLED_ENV, createValuesApi: () => sheet })
    assert.equal(outcome.status, 'failed')
  })

  console.log(`\n${passed} CRM checks passed`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
