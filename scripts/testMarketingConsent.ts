/**
 * Marketing consent + privacy notice: mapping, server finalisation, payload parsing and raw_payload
 * evidence in the legacy sheet, Raw_Leads and New CRM rows. Run: npm run test:marketing-consent
 */
import assert from 'node:assert/strict'

import { buildCrmRawEnquiryRecord } from '../lib/crmRawEnquiries'
import { buildGoogleSheetsRow } from '../lib/enquiryGoogleSheets'
import { parseEnquiryPayload, type EnquiryPayload } from '../lib/enquiryPayload'
import {
  MARKETING_CONSENT_VERSION,
  MARKETING_CONSENT_WORDING,
  buildMarketingConsentInput,
  finalizeMarketingConsent,
  marketingPermissionsFromSelection,
} from '../lib/marketingConsent'
import { normalizeEnquiryToLead } from '../lib/normalizedLead'
import { PRIVACY_NOTICE_TEXT, PRIVACY_NOTICE_VERSION, PRIVACY_NOTICE_WORDING } from '../lib/privacyNotice'

const NOW = new Date('2026-12-11T23:30:00.000Z')
let passed = 0
function test(name: string, fn: () => void) {
  fn()
  passed++
  console.log(`ok - ${name}`)
}

const planJourney = {
  kind: 'plan_journey',
  fullName: 'Consent Test',
  travellerType: 'family',
  travellerTypeTitle: 'Family',
  season: 'dry',
  seasonLine: 'Dry season',
  partySize: 2,
  contactChannel: 'email',
  email: 'consent-test@example.com',
  emailMessage: '',
  pageUrl: 'https://www.ecotone.eco/',
  privacyNoticeVersion: PRIVACY_NOTICE_VERSION,
  privacyNoticeShownAt: '2026-12-11T23:29:00.000Z',
}

const wbtw = {
  kind: 'wonder_beyond_the_wonder',
  flowType: 'wonder_beyond_the_wonder',
  flowLabel: 'Wonder Beyond the Wonder',
  fullName: 'Consent Test',
  email: 'consent-test@example.com',
  phoneCountryCode: '+44',
  phone: '7911123456',
  fullPhone: '+447911123456',
  travelTiming: 'Early 2027',
  groupSize: '2',
  interest: '',
  contactChannel: 'form',
  source: 'wonder-beyond-the-wonder-landing',
  pageUrl: 'https://www.ecotone.eco/wonder-beyond-the-wonder',
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  utmTerm: '',
  utmContent: '',
  gclid: '',
  gbraid: '',
  wbraid: '',
  privacyNoticeVersion: PRIVACY_NOTICE_VERSION,
  privacyNoticeShownAt: '2026-12-11T23:29:00.000Z',
}

const mcvNoPhone = {
  ...wbtw,
  kind: 'manu_conservation_volunteer',
  flowType: 'manu_conservation_volunteer',
  flowLabel: 'Manu Conservation Volunteer',
  phoneCountryCode: '',
  phone: '',
  fullPhone: '',
  travelTiming: 'September 2026',
  groupSize: 'Just me',
  source: 'manu-conservation-volunteer-landing',
  basePrice: 1000,
  discountPercent: 30,
  offerPrice: 700,
  duration: '4 weeks',
}

const parse = (body: object) => {
  const payload = parseEnquiryPayload(body, { now: NOW })
  assert.ok(payload, 'payload parses')
  return payload as EnquiryPayload
}

test('approved wording is stored verbatim for the current version', () => {
  const w = MARKETING_CONSENT_WORDING[MARKETING_CONSENT_VERSION]
  assert.equal(w.title, 'Unlock exclusive offers.')
  assert.equal(w.body, 'Be the first to receive exclusive offers, special rates and early access to new Ecotone experiences.')
  assert.deepEqual(Object.values(w.options), ['Email + WhatsApp', 'Email only', 'WhatsApp only'])
  assert.equal(w.supportingText, 'Optional. Opt out at any time.')
})

test('selection maps to two independent permissions', () => {
  assert.deepEqual(marketingPermissionsFromSelection('email_whatsapp'), { email: true, whatsapp: true })
  assert.deepEqual(marketingPermissionsFromSelection('email'), { email: true, whatsapp: false })
  assert.deepEqual(marketingPermissionsFromSelection('whatsapp'), { email: false, whatsapp: true })
  assert.deepEqual(marketingPermissionsFromSelection(null), { email: false, whatsapp: false })
})

test('server record: timestamp, source, version and wording snapshot are server-derived', () => {
  const r = finalizeMarketingConsent(buildMarketingConsentInput('email'), { hasValidPhone: false, now: NOW })!
  assert.equal(r.email, true)
  assert.equal(r.whatsapp, false)
  assert.equal(r.recordedAt, NOW.toISOString())
  assert.equal(r.source, 'website')
  assert.equal(r.version, MARKETING_CONSENT_VERSION)
  assert.equal(r.wording.selectedLabel, 'Email only')
  assert.equal(r.wording.title, 'Unlock exclusive offers.')
})

test('client-supplied permissions / timestamps are ignored', () => {
  const r = finalizeMarketingConsent(
    { selection: null, version: MARKETING_CONSENT_VERSION, email: true, whatsapp: true, recordedAt: '1999-01-01T00:00:00Z' },
    { hasValidPhone: true, now: NOW },
  )!
  assert.equal(r.email, false)
  assert.equal(r.whatsapp, false)
  assert.equal(r.recordedAt, NOW.toISOString())
  assert.equal(r.wording.selectedLabel, null)
})

test('unknown version or selection records no consent at all', () => {
  assert.equal(finalizeMarketingConsent({ selection: 'email', version: '1999-01-01' }, { hasValidPhone: true }), undefined)
  assert.equal(finalizeMarketingConsent({ selection: 'instagram', version: MARKETING_CONSENT_VERSION }, { hasValidPhone: true }), undefined)
  assert.equal(finalizeMarketingConsent(undefined, { hasValidPhone: true }), undefined)
})

test('WhatsApp consent is refused without a valid phone; email part of the choice is kept', () => {
  const r = finalizeMarketingConsent(buildMarketingConsentInput('email_whatsapp'), { hasValidPhone: false, now: NOW })!
  assert.equal(r.email, true)
  assert.equal(r.whatsapp, false)
  assert.equal(r.whatsappRejectedReason, 'no_valid_phone')
})

test('plan journey (no phone field): WhatsApp never granted, email granted', () => {
  const p = parse({ ...planJourney, marketingConsent: buildMarketingConsentInput('email_whatsapp') })
  assert.equal(p.marketingConsent?.email, true)
  assert.equal(p.marketingConsent?.whatsapp, false)
  assert.equal(p.privacyNoticeVersion, PRIVACY_NOTICE_VERSION)
})

test('WBTW with a valid phone: WhatsApp only → whatsapp true, email false', () => {
  const p = parse({ ...wbtw, marketingConsent: buildMarketingConsentInput('whatsapp') })
  assert.deepEqual([p.marketingConsent?.email, p.marketingConsent?.whatsapp], [false, true])
  assert.equal(p.marketingConsent?.whatsappRejectedReason, undefined)
})

test('MCV without phone: WhatsApp only → no permissions, rejection recorded', () => {
  const p = parse({ ...mcvNoPhone, marketingConsent: buildMarketingConsentInput('whatsapp') })
  assert.deepEqual([p.marketingConsent?.email, p.marketingConsent?.whatsapp], [false, false])
  assert.equal(p.marketingConsent?.whatsappRejectedReason, 'no_valid_phone')
})

test('no selection → explicit false / false record (no new consent)', () => {
  const p = parse({ ...wbtw, marketingConsent: buildMarketingConsentInput(null) })
  assert.deepEqual([p.marketingConsent?.email, p.marketingConsent?.whatsapp, p.marketingConsent?.selection], [false, false, null])
})

test('never inferred: WhatsApp contact channel or missing block gives no consent record', () => {
  const p = parse({ ...wbtw, contactChannel: 'whatsapp' })
  assert.equal(p.marketingConsent, undefined)
})

test('privacy notice: optional for plan / book / WBTW, still required for Manu forms', () => {
  assert.equal(parse({ ...planJourney, privacyNoticeVersion: '', privacyNoticeShownAt: '' }).privacyNoticeVersion, undefined)
  assert.equal(parseEnquiryPayload({ ...mcvNoPhone, privacyNoticeVersion: '' }), null)
  assert.equal(PRIVACY_NOTICE_TEXT, PRIVACY_NOTICE_WORDING['2026-12-11'].all_forms)
  assert.ok(!PRIVACY_NOTICE_TEXT.includes('Field Crew'))
})

test('consent evidence reaches raw payload in legacy sheet, Raw_Leads and New CRM', () => {
  const p = parse({ ...wbtw, marketingConsent: buildMarketingConsentInput('email_whatsapp') })
  const lead = normalizeEnquiryToLead(p, { leadId: 'TEST-CONSENT-0001', dateTimeIso: NOW.toISOString() })
  const legacyRaw = buildGoogleSheetsRow(NOW.toISOString(), p).find((cell) => cell.startsWith('{'))!
  const crm = buildCrmRawEnquiryRecord(p, lead)
  for (const raw of [legacyRaw, lead.rawPayload, crm.raw_payload]) {
    const parsed = JSON.parse(raw) as EnquiryPayload
    assert.equal(parsed.marketingConsent?.email, true)
    assert.equal(parsed.marketingConsent?.whatsapp, true)
    assert.equal(parsed.marketingConsent?.wording.selectedLabel, 'Email + WhatsApp')
    assert.equal(parsed.privacyNoticeVersion, PRIVACY_NOTICE_VERSION)
  }
})

console.log(`\n${passed} marketing consent checks passed`)
