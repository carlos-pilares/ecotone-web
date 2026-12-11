/**
 * Website attribution checks (pure logic + in-memory browser environment; no network).
 * Run: npx tsx scripts/testAttribution.ts
 */
import assert from 'node:assert/strict'

import {
  ATTRIBUTION_MAX_AGE_MS,
  ATTRIBUTION_STORAGE_KEY,
  createAttributionStore,
  readAttributionParams,
  withEnquiryAttribution,
  type EnquiryAttribution,
} from '../lib/attribution'
import { buildCrmRawEnquiryRecord } from '../lib/crmRawEnquiries'
import { parseEnquiryPayload, type EnquiryPayload } from '../lib/enquiryPayload'
import { normalizeEnquiryToLead } from '../lib/normalizedLead'

const T0 = Date.parse('2026-12-11T12:00:00.000Z')

class MemoryStorage {
  map = new Map<string, string>()
  getItem(k: string) {
    return this.map.get(k) ?? null
  }
  setItem(k: string, v: string) {
    this.map.set(k, v)
  }
  removeItem(k: string) {
    this.map.delete(k)
  }
}

function browser(opts: { consent?: 'granted' | 'denied' | null; storage?: MemoryStorage } = {}) {
  const state = {
    href: 'https://www.ecotone.eco/',
    consent: opts.consent ?? null,
    now: T0,
    storage: opts.storage ?? new MemoryStorage(),
  }
  const store = createAttributionStore({
    getSearch: () => new URL(state.href).search,
    getHref: () => state.href,
    getStorage: () => state.storage,
    consentGranted: () => state.consent === 'granted',
    now: () => state.now,
  })
  const visit = (path: string) => {
    state.href = `https://www.ecotone.eco${path}`
    store.capture()
  }
  return { state, store, visit }
}

const META = '?utm_source=meta&utm_medium=paid_social&utm_campaign=manu_field_crew_2027&utm_content=carousel&utm_term=120250391843440590'

let passed = 0
function test(name: string, fn: () => void) {
  fn()
  passed++
  console.log(`ok - ${name}`)
}

test('URL parsing: only non-empty values, first non-empty duplicate wins, sanitised', () => {
  assert.deepEqual(readAttributionParams('?utm_source=&utm_medium=email'), { utm_medium: 'email' })
  assert.deepEqual(readAttributionParams('?utm_source=crm_test&utm_source=chatgpt.com'), { utm_source: 'crm_test' })
  assert.deepEqual(readAttributionParams('?utm_source=%20meta%0A&gclid=abc'), { utm_source: 'meta', gclid: 'abc' })
  assert.equal(readAttributionParams(`?utm_campaign=${'x'.repeat(500)}`).utm_campaign!.length, 200)
  assert.deepEqual(readAttributionParams('?ref=foo&fbclid=xyz'), {})
})

test('no evidence → no attribution (never Direct / Organic)', () => {
  const b = browser()
  b.visit('/')
  b.visit('/experiences')
  assert.equal(b.store.getEnquiryAttribution(), null)
})

test('landing UTMs survive internal navigation (in memory, no consent needed)', () => {
  const b = browser()
  b.visit(`/manu-field-crew-2027${META}`)
  b.visit('/experiences')
  b.visit('/experiences/manu-gradient-expedition-4d-3n')
  const a = b.store.getEnquiryAttribution()!
  assert.equal(a.utmSource, 'meta')
  assert.equal(a.utmMedium, 'paid_social')
  assert.equal(a.utmTerm, '120250391843440590')
  assert.equal(a.origin, 'stored_touch')
  assert.equal(a.landingPage, `https://www.ecotone.eco/manu-field-crew-2027${META}`)
  assert.equal(a.capturedAt, new Date(T0).toISOString())
  assert.equal(b.state.storage.map.size, 0, 'nothing persisted without consent')
})

test('submit page with parameters reports origin current_url', () => {
  const b = browser()
  b.visit(`/manu-field-crew-2027${META}`)
  assert.equal(b.store.getEnquiryAttribution()!.origin, 'current_url')
})

test('consent granted: persisted to localStorage and restored after reload / new tab', () => {
  const storage = new MemoryStorage()
  const first = browser({ consent: 'granted', storage })
  first.visit(`/wonder-beyond-the-wonder${META}`)
  assert.ok(storage.getItem(ATTRIBUTION_STORAGE_KEY))
  const reloaded = browser({ consent: 'granted', storage })
  reloaded.visit('/wonder-beyond-the-wonder')
  assert.equal(reloaded.store.getEnquiryAttribution()!.utmSource, 'meta')
})

test('no consent / denied: nothing read from or written to storage', () => {
  const storage = new MemoryStorage()
  storage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify({ v: 1, params: { utm_source: 'old' }, landingPage: '', capturedAt: new Date(T0).toISOString() }))
  const undecided = browser({ consent: null, storage })
  undecided.visit('/')
  assert.equal(undecided.store.getEnquiryAttribution(), null)
  const denied = browser({ consent: 'denied', storage })
  denied.visit(`/${META}`)
  assert.equal(storage.getItem(ATTRIBUTION_STORAGE_KEY), null, 'denied removes the persisted touch')
})

test('withdrawal (consent cookie cleared): persisted touch is removed on the next page load', () => {
  const storage = new MemoryStorage()
  browser({ consent: 'granted', storage }).visit(`/${META}`)
  assert.ok(storage.getItem(ATTRIBUTION_STORAGE_KEY))
  const withdrawn = browser({ consent: null, storage })
  withdrawn.visit('/experiences')
  assert.equal(storage.getItem(ATTRIBUTION_STORAGE_KEY), null)
  assert.equal(withdrawn.store.getEnquiryAttribution(), null)
})

test('consent choice syncs: granted persists the in-memory touch, denied removes it', () => {
  const b = browser({ consent: null })
  b.visit(`/manu-conservation-volunteer${META}`)
  assert.equal(b.state.storage.map.size, 0)
  b.state.consent = 'granted'
  b.store.syncConsent('granted')
  assert.ok(b.state.storage.getItem(ATTRIBUTION_STORAGE_KEY))
  b.state.consent = 'denied'
  b.store.syncConsent('denied')
  assert.equal(b.state.storage.getItem(ATTRIBUTION_STORAGE_KEY), null)
  assert.equal(b.store.getEnquiryAttribution()!.utmSource, 'meta', 'in-memory touch remains for this page session')
})

test('repeat visit or url_passthrough click ID keeps the original touch', () => {
  const b = browser()
  b.visit('/?utm_source=google&utm_medium=cpc&gclid=G1')
  b.state.now += 60_000
  b.visit('/experiences?gclid=G1')
  b.visit('/?utm_source=google&utm_medium=cpc&gclid=G1')
  const a = b.store.getEnquiryAttribution()!
  assert.equal(a.utmSource, 'google')
  assert.equal(a.capturedAt, new Date(T0).toISOString())
})

test('a new campaign replaces the touch as a unit (no mixed sources)', () => {
  const b = browser()
  b.visit(`/${META}`)
  b.visit('/?gclid=NEWCLICK')
  const a = b.store.getEnquiryAttribution()!
  assert.equal(a.gclid, 'NEWCLICK')
  assert.equal(a.utmSource, '', 'Meta UTMs are not carried into the Google Ads touch')
  assert.equal(a.utmCampaign, '')
})

test('empty incoming parameters never overwrite stored values', () => {
  const b = browser()
  b.visit(`/${META}`)
  b.visit('/experiences?utm_source=&utm_medium=&utm_campaign=')
  assert.equal(b.store.getEnquiryAttribution()!.utmSource, 'meta')
})

test('persisted touches expire after 30 days', () => {
  const storage = new MemoryStorage()
  const b = browser({ consent: 'granted', storage })
  b.visit(`/${META}`)
  const later = browser({ consent: 'granted', storage })
  later.state.now = T0 + ATTRIBUTION_MAX_AGE_MS + 1
  later.visit('/')
  assert.equal(later.store.getEnquiryAttribution(), null)
  assert.equal(storage.getItem(ATTRIBUTION_STORAGE_KEY), null)
})

test('corrupted storage is ignored', () => {
  const storage = new MemoryStorage()
  storage.setItem(ATTRIBUTION_STORAGE_KEY, '{not json')
  const b = browser({ consent: 'granted', storage })
  b.visit('/')
  assert.equal(b.store.getEnquiryAttribution(), null)
})

// ---------------------------------------------------------------------------
// Payload + server + CRM
// ---------------------------------------------------------------------------

const attribution: EnquiryAttribution = {
  utmSource: 'meta',
  utmMedium: 'paid_social',
  utmCampaign: 'manu_field_crew_2027',
  utmContent: 'carousel',
  utmTerm: '120250391843440590',
  gclid: '',
  gbraid: '',
  wbraid: '',
  landingPage: `https://www.ecotone.eco/manu-field-crew-2027${META}`,
  capturedAt: new Date(T0).toISOString(),
  origin: 'stored_touch',
}

const plan: EnquiryPayload = {
  kind: 'plan_journey',
  fullName: 'Synthetic Plan',
  travellerType: 'Family',
  travellerTypeTitle: 'Family',
  season: 's',
  seasonLine: 's',
  partySize: 2,
  contactChannel: 'email',
  email: 'plan@example.com',
  emailMessage: '',
  pageUrl: 'https://www.ecotone.eco/experiences',
}

const mfc = {
  kind: 'manu_conservation_volunteer',
  flowType: 'manu_conservation_volunteer',
  flowLabel: 'Manu Conservation Volunteer',
  fullName: 'Synthetic Crew',
  email: 'mfc@example.com',
  phoneCountryCode: '',
  phone: '',
  fullPhone: '',
  travelTiming: 'Apr – Jun 2027',
  groupSize: 'Just me',
  contactChannel: 'form',
  source: 'manu-field-crew-2027-landing',
  pageUrl: 'https://www.ecotone.eco/manu-field-crew-2027',
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  utmTerm: '',
  utmContent: '',
  gclid: '',
  gbraid: '',
  wbraid: '',
  basePrice: 2600,
  discountPercent: 0,
  offerPrice: 2600,
  duration: '4 weeks',
  privacyNoticeVersion: 'v',
  privacyNoticeShownAt: 'x',
} as EnquiryPayload

test('withEnquiryAttribution: no attribution leaves the payload untouched', () => {
  assert.equal(withEnquiryAttribution(plan, null), plan)
})

test('withEnquiryAttribution: fills empty campaign fields, never overwrites non-empty ones', () => {
  const filled = withEnquiryAttribution(mfc, attribution) as Extract<EnquiryPayload, { kind: 'manu_conservation_volunteer' }>
  assert.equal(filled.utmSource, 'meta')
  assert.equal(filled.utmTerm, '120250391843440590')
  const own = withEnquiryAttribution({ ...mfc, utmSource: 'newsletter' } as EnquiryPayload, attribution) as typeof filled
  assert.equal(own.utmSource, 'newsletter')
  assert.equal(own.utmMedium, 'paid_social')
})

test('server parser keeps sanitised attribution and drops it without evidence', () => {
  const parsed = parseEnquiryPayload(JSON.parse(JSON.stringify({ ...plan, attribution: { ...attribution, extra: 'x', utmSource: ' meta\n' } })))!
  assert.deepEqual(parsed.attribution, attribution)
  const empty = parseEnquiryPayload({ ...plan, attribution: { ...attribution, utmSource: '', utmMedium: '', utmCampaign: '', utmContent: '', utmTerm: '' } })!
  assert.equal(empty.attribution, undefined)
  const badOrigin = parseEnquiryPayload({ ...plan, attribution: { ...attribution, origin: 'guess' } })!
  assert.equal(badOrigin.attribution, undefined)
  assert.equal(parseEnquiryPayload({ ...plan, attribution: 'meta' })!.attribution, undefined)
})

test('CRM: plan journey after internal navigation gets UTM columns, labels and landing page', () => {
  const payload = parseEnquiryPayload(withEnquiryAttribution(plan, attribution))!
  const lead = normalizeEnquiryToLead(payload, { leadId: 'ECO-261211-ABCD', dateTimeIso: new Date(T0).toISOString() })
  const r = buildCrmRawEnquiryRecord(payload, lead)
  assert.equal(r.utm_source, 'meta')
  assert.equal(r.utm_medium, 'paid_social')
  assert.equal(r.utm_campaign, 'manu_field_crew_2027')
  assert.equal(r.utm_content, 'carousel')
  assert.equal(r.utm_term, '120250391843440590')
  assert.equal(r.acquisition_source, 'Meta')
  assert.equal(r.acquisition_medium, 'Paid social')
  assert.equal(r.landing_page, attribution.landingPage)
  assert.deepEqual(JSON.parse(r.raw_payload).attribution, attribution)
})

test('CRM: Google Ads click ID carried by attribution maps to Google / Paid search', () => {
  const payload = parseEnquiryPayload(
    withEnquiryAttribution(plan, { ...attribution, utmSource: '', utmMedium: '', utmCampaign: '', utmContent: '', utmTerm: '', gclid: 'G1' }),
  )!
  const r = buildCrmRawEnquiryRecord(payload, normalizeEnquiryToLead(payload, { leadId: 'ECO-261211-ABCE' }))
  assert.equal(r.acquisition_source, 'Google')
  assert.equal(r.acquisition_medium, 'Paid search')
  assert.equal(r.utm_source, '')
})

test('CRM: no attribution keeps every attribution column blank', () => {
  const payload = parseEnquiryPayload(plan)!
  const r = buildCrmRawEnquiryRecord(payload, normalizeEnquiryToLead(payload, { leadId: 'ECO-261211-ABCF' }))
  assert.deepEqual([r.utm_source, r.utm_medium, r.acquisition_source, r.acquisition_medium], ['', '', '', ''])
  assert.equal(r.landing_page, plan.pageUrl)
})

test('investigation: the site records exactly the utm_source present in the browser URL', () => {
  assert.equal(readAttributionParams('?utm_source=crm_test&utm_medium=qa&utm_campaign=integration_test&utm_content=production_validation').utm_source, 'crm_test')
  assert.equal(readAttributionParams('?utm_source=chatgpt.com&utm_medium=qa&utm_campaign=integration_test&utm_content=production_validation').utm_source, 'chatgpt.com')
})

console.log(`\n${passed} attribution checks passed`)
