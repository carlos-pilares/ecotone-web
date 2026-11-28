/**
 * Final phone submission QA matrix (no network / Sheets writes).
 * Run: npx tsx scripts/qaPhoneSubmission.ts
 */
import assert from 'node:assert/strict'

import { buildNormalizedGoogleSheetsRow } from '../lib/enquiryGoogleSheets'
import { parseEnquiryPayload } from '../lib/enquiryPayload'
import { normalizeEnquiryToLead } from '../lib/normalizedLead'
import { validatePhone } from '../lib/phone'

const mfcBase = {
  kind: 'manu_conservation_volunteer' as const,
  flowType: 'manu_conservation_volunteer' as const,
  flowLabel: 'Manu Conservation Volunteer' as const,
  fullName: 'QA Tester',
  email: 'qa@example.com',
  travelTiming: 'Early 2027',
  groupSize: 'Just me',
  contactChannel: 'form' as const,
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
  privacyNoticeVersion: '2026-01-01',
  privacyNoticeShownAt: '2026-11-28T00:00:00.000Z',
}

const wbtwBase = {
  kind: 'wonder_beyond_the_wonder' as const,
  flowType: 'wonder_beyond_the_wonder' as const,
  flowLabel: 'Wonder Beyond the Wonder' as const,
  fullName: 'QA Tester',
  email: 'qa@example.com',
  travelTiming: 'Early 2027',
  groupSize: '2',
  interest: 'Nature adventure',
  contactChannel: 'form' as const,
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
}

type Row = { name: string; pass: boolean; detail: string }
const rows: Row[] = []

function check(name: string, pass: boolean, detail: string) {
  rows.push({ name, pass, detail })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name} — ${detail}`)
}

{
  const clientErr = validatePhone({ countryId: 'GB', customCode: '', phone: '12' })
  check('1a client invalid blocks submit path', Boolean(clientErr), clientErr ?? 'no error')
  const server = parseEnquiryPayload({ ...mfcBase, phoneCountryCode: '+44', phone: '12' })
  check('1b server rejects invalid MFC/MCV', server === null, server ? 'accepted' : 'rejected')
  const serverW = parseEnquiryPayload({ ...wbtwBase, phoneCountryCode: '+44', phone: '12' })
  check('1c server rejects invalid WBTW', serverW === null, serverW ? 'accepted' : 'rejected')
}

{
  for (const [label, source, pageUrl] of [
    ['MFC', 'manu-field-crew-2027-landing', 'https://www.ecotone.eco/manu-field-crew-2027'],
    [
      'MCV',
      'manu-conservation-volunteer-landing',
      'https://www.ecotone.eco/manu-conservation-volunteer',
    ],
  ] as const) {
    const parsed = parseEnquiryPayload({
      ...mfcBase,
      source,
      pageUrl,
      phoneCountryCode: '+44',
      phone: '',
    })
    check(`2a ${label} empty phone accepted`, parsed !== null, parsed ? 'ok' : 'null')
    if (parsed && parsed.kind === 'manu_conservation_volunteer') {
      check(
        `2b ${label} no dial-code placeholder`,
        parsed.phoneCountryCode === '' &&
          parsed.phone === '' &&
          parsed.fullPhone === 'Not provided',
        JSON.stringify({
          phoneCountryCode: parsed.phoneCountryCode,
          phone: parsed.phone,
          fullPhone: parsed.fullPhone,
        }),
      )
      const lead = normalizeEnquiryToLead(parsed)
      check(
        `2c ${label} CRM phoneNumber blank`,
        lead.phoneNumber === '',
        JSON.stringify(lead.phoneNumber),
      )
      const row = buildNormalizedGoogleSheetsRow(lead)
      check(
        `2d ${label} Sheets phone cell blank`,
        row[11] === '',
        JSON.stringify(row[11]),
      )
    }
  }

  const w = parseEnquiryPayload({ ...wbtwBase, phoneCountryCode: '+51', phone: '' })
  check('2e WBTW empty accepted', w !== null, w ? 'ok' : 'null')
  if (w && w.kind === 'wonder_beyond_the_wonder') {
    check(
      '2f WBTW empty phone no placeholder',
      w.phoneCountryCode === '' && w.phone === '' && w.fullPhone === 'Not provided',
      JSON.stringify({
        phoneCountryCode: w.phoneCountryCode,
        phone: w.phone,
        fullPhone: w.fullPhone,
      }),
    )
    const wLead = normalizeEnquiryToLead(w)
    check(
      '2g WBTW CRM phoneNumber blank',
      wLead.phoneNumber === '',
      JSON.stringify(wLead.phoneNumber),
    )
  }
}

{
  const parsed = parseEnquiryPayload({
    ...mfcBase,
    phoneCountryCode: '+44',
    phone: '7856123456',
  })
  assert.ok(parsed && parsed.kind === 'manu_conservation_volunteer')
  check('3a valid UK → E.164 fullPhone', parsed.fullPhone === '+447856123456', parsed.fullPhone)
  check(
    '3b phoneCountryCode / phone preserved',
    parsed.phoneCountryCode === '+44' && parsed.phone === '7856123456',
    JSON.stringify({
      phoneCountryCode: parsed.phoneCountryCode,
      phone: parsed.phone,
    }),
  )
  const lead = normalizeEnquiryToLead(parsed)
  check(
    '3c phoneNumber maps from fullPhone',
    lead.phoneNumber === '+447856123456',
    lead.phoneNumber,
  )
  const row = buildNormalizedGoogleSheetsRow(lead)
  check('3d Sheets stores E.164 as text', row[11] === "'+447856123456", row[11])
  check(
    '3e campaign kind unchanged (MFC via manu_conservation_volunteer)',
    parsed.kind === 'manu_conservation_volunteer' &&
      lead.campaignName === 'Manu Field Crew 2027',
    `kind=${parsed.kind} campaign=${lead.campaignName}`,
  )
}

{
  const bypass = parseEnquiryPayload({
    ...mfcBase,
    phoneCountryCode: '+51',
    phone: '999',
  })
  check('4 server rejects client-bypass invalid', bypass === null, bypass ? 'LEAKED' : 'blocked')
}

check(
  '5a phone optional (empty validates)',
  validatePhone({ countryId: 'GB', customCode: '', phone: '' }) === null,
  'empty OK',
)

const failed = rows.filter((r) => !r.pass)
console.log(`\n${rows.length - failed.length}/${rows.length} checks passed`)
if (failed.length) process.exit(1)
