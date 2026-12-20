/**
 * Phone validation / E.164 normalisation checks.
 * Run: npx tsx scripts/testPhone.ts
 */
import assert from 'node:assert/strict'

import {
  buildPhonePayloadFields,
  parsePhoneFieldsFromPayload,
  suggestCountryFromLocale,
  validateAndBuildPhonePayload,
  validatePhone,
} from '../lib/phone'

function assertValidE164(
  countryId: string,
  phone: string,
  expectedE164: string,
  customCode = '',
) {
  const result = validateAndBuildPhonePayload({ countryId, customCode, phone })
  assert.equal(result.ok, true, `expected valid for ${countryId} ${phone}`)
  if (!result.ok) return
  assert.equal(result.fields.fullPhone, expectedE164)
  assert.equal(result.fields.fullPhone.startsWith('+'), true)
  assert.equal(result.fields.fullPhone.includes(' '), false)
}

// --- Locale suggestion (explicit region only) ---
{
  assert.equal(suggestCountryFromLocale('en-GB'), 'GB')
  assert.equal(suggestCountryFromLocale('es-PE'), 'PE')
  assert.equal(suggestCountryFromLocale('en-US'), 'US')
  assert.equal(suggestCountryFromLocale('es-ES'), 'ES')
  assert.equal(suggestCountryFromLocale('en'), null)
  assert.equal(suggestCountryFromLocale('fr'), null)
  assert.equal(suggestCountryFromLocale('zh-Hant-XX'), null)
  assert.equal(suggestCountryFromLocale(''), null)
  assert.equal(suggestCountryFromLocale(null), null)
}

// --- Empty optional phone ---
{
  const result = validateAndBuildPhonePayload({
    countryId: '',
    customCode: '',
    phone: '',
  })
  assert.equal(result.ok, true)
  if (result.ok) {
    assert.equal(result.fields.fullPhone, 'Not provided')
    assert.equal(result.fields.phone, '')
    assert.equal(result.fields.phoneCountryCode, '')
  }
  // Country selected but number left empty → still empty CRM phone fields.
  const withCountry = validateAndBuildPhonePayload({
    countryId: 'GB',
    customCode: '',
    phone: '',
  })
  assert.equal(withCountry.ok, true)
  if (withCountry.ok) {
    assert.equal(withCountry.fields.phoneCountryCode, '')
    assert.equal(withCountry.fields.phone, '')
    assert.equal(withCountry.fields.fullPhone, 'Not provided')
  }
  assert.equal(validatePhone({ countryId: 'PE', customCode: '', phone: '' }), null)
  assert.equal(validatePhone({ countryId: '', customCode: '', phone: '   ' }), null)
}

// --- Peru (+51) ---
assertValidE164('PE', '999 888 777', '+51999888777')
{
  const incomplete = validateAndBuildPhonePayload({
    countryId: 'PE',
    customCode: '',
    phone: '99988877',
  })
  assert.equal(incomplete.ok, false, 'Peru 8-digit mobile must be invalid')
  if (!incomplete.ok) {
    assert.match(incomplete.error, /valid phone number/i)
  }
  assert.equal(
    validatePhone({ countryId: 'PE', customCode: '', phone: '99988877' }),
    'Please enter a valid phone number for the selected country.',
  )
}

// --- UK (+44) ---
assertValidE164('GB', '7856 123456', '+447856123456')

// --- USA (+1) ---
assertValidE164('US', '2025551234', '+12025551234')

// --- Spain (+34) ---
assertValidE164('ES', '612 345 678', '+34612345678')

// --- Custom dial code (Portugal) ---
{
  const result = validateAndBuildPhonePayload({
    countryId: 'OTHER',
    customCode: '+351',
    phone: '912345678',
  })
  assert.equal(result.ok, true, 'custom +351 should validate')
  if (result.ok) {
    assert.equal(result.fields.fullPhone, '+351912345678')
    assert.equal(result.fields.phoneCountryCode, '+351')
  }
}

// --- Invalid national number ---
{
  const result = validateAndBuildPhonePayload({
    countryId: 'PE',
    customCode: '',
    phone: '123',
  })
  assert.equal(result.ok, false)
  if (!result.ok) {
    assert.match(result.error, /valid phone number/i)
  }
}

// --- Phone without country ---
{
  const result = validateAndBuildPhonePayload({
    countryId: '',
    customCode: '',
    phone: '999888777',
  })
  assert.equal(result.ok, false)
  if (!result.ok) {
    assert.match(result.error, /country/i)
  }
}

// --- Custom without dial code ---
{
  const result = validateAndBuildPhonePayload({
    countryId: 'OTHER',
    customCode: '',
    phone: '912345678',
  })
  assert.equal(result.ok, false)
}

// --- Server parse: empty ---
{
  const parsed = parsePhoneFieldsFromPayload({
    phoneCountryCode: '+51',
    phone: '',
  })
  assert.equal(parsed.ok, true)
  if (parsed.ok) {
    assert.equal(parsed.fields.fullPhone, 'Not provided')
    assert.equal(parsed.fields.phoneCountryCode, '')
    assert.equal(parsed.fields.phone, '')
  }
}

// --- Server parse: valid PE ---
{
  const parsed = parsePhoneFieldsFromPayload({
    phoneCountryCode: '+51',
    phone: '999888777',
  })
  assert.equal(parsed.ok, true)
  if (parsed.ok) {
    assert.equal(parsed.fields.fullPhone, '+51999888777')
    assert.equal(parsed.fields.phone, '999888777')
    assert.equal(parsed.fields.phoneCountryCode, '+51')
  }
}

// --- Server parse: invalid rejected ---
{
  const parsed = parsePhoneFieldsFromPayload({
    phoneCountryCode: '+51',
    phone: '12',
  })
  assert.equal(parsed.ok, false)
}

// --- buildPhonePayloadFields E.164 ---
{
  const fields = buildPhonePayloadFields({
    countryId: 'GB',
    customCode: '',
    phone: '7856123456',
  })
  assert.equal(fields.fullPhone, '+447856123456')
}

console.log('testPhone: all assertions passed')
