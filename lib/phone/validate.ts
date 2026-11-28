import {
  COUNTRY_DIAL_OPTIONS,
  OTHER_COUNTRY_ID,
} from './countries'
import {
  buildPhonePayloadFields,
  dialCodeForValue,
  normalizeDialCode,
  parsePhoneFormValue,
  sanitizePhoneInput,
  type PhoneFormValue,
  type PhonePayloadFields,
} from './normalize'

export const PHONE_ERROR_INVALID =
  'Please enter a valid phone number for the selected country.'
export const PHONE_ERROR_COUNTRY_REQUIRED =
  'Select a country code for this phone number.'
export const PHONE_ERROR_CUSTOM_CODE =
  'Enter a valid country calling code (for example +33).'

function hasNationalDigits(phone: string): boolean {
  return sanitizePhoneInput(phone).replace(/\D/g, '').length > 0
}

/**
 * Validate an optional phone field.
 * Empty phone is always valid.
 * When a national number is present, country (or custom dial code) is required
 * and the number must be valid for that country / E.164 combination.
 */
export function validatePhone(value: PhoneFormValue): string | null {
  if (!hasNationalDigits(value.phone)) return null

  if (!value.countryId) {
    return PHONE_ERROR_COUNTRY_REQUIRED
  }

  if (value.countryId === OTHER_COUNTRY_ID) {
    const dial = dialCodeForValue(value)
    if (!dial) return PHONE_ERROR_CUSTOM_CODE
  }

  const parsed = parsePhoneFormValue(value)
  if (!parsed || !parsed.isValid()) {
    return PHONE_ERROR_INVALID
  }

  return null
}

export type PhoneValidationResult =
  | { ok: true; fields: PhonePayloadFields }
  | { ok: false; error: string }

/** Validate and, when valid, return CRM payload fields (E.164 fullPhone). */
export function validateAndBuildPhonePayload(
  value: PhoneFormValue,
): PhoneValidationResult {
  const error = validatePhone(value)
  if (error) return { ok: false, error }
  return { ok: true, fields: buildPhonePayloadFields(value) }
}

function inferFormValueFromPayload(input: {
  phoneCountryCode: string
  phone: string
}): PhoneFormValue {
  const normalizedCode = normalizeDialCode(input.phoneCountryCode)
  if (!normalizedCode) {
    return { countryId: '', customCode: '', phone: input.phone }
  }

  const preset = COUNTRY_DIAL_OPTIONS.find(
    (item) => item.id !== OTHER_COUNTRY_ID && item.code === normalizedCode,
  )
  if (preset) {
    return { countryId: preset.id, customCode: '', phone: input.phone }
  }

  return {
    countryId: OTHER_COUNTRY_ID,
    customCode: normalizedCode,
    phone: input.phone,
  }
}

/**
 * Server-side phone parse for enquiry payloads.
 * Accepts empty phone; rejects invalid numbers so they never enter Sheets/CRM.
 */
export function parsePhoneFieldsFromPayload(input: {
  phoneCountryCode: unknown
  phone: unknown
}): PhoneValidationResult {
  const phone =
    typeof input.phone === 'string' ? sanitizePhoneInput(input.phone).trim() : ''

  if (!hasNationalDigits(phone)) {
    return {
      ok: true,
      fields: {
        phoneCountryCode: '',
        phone: '',
        fullPhone: 'Not provided',
      },
    }
  }

  const phoneCountryCode =
    typeof input.phoneCountryCode === 'string' ? input.phoneCountryCode.trim() : ''

  return validateAndBuildPhonePayload(
    inferFormValueFromPayload({ phoneCountryCode, phone }),
  )
}
