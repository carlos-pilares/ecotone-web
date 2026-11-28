import {
  parsePhoneNumberFromString,
  type CountryCode,
  type PhoneNumber,
} from 'libphonenumber-js/core'
import metadata from 'libphonenumber-js/metadata.max.json'

import {
  OTHER_COUNTRY_ID,
  getCountryDialOption,
  isPresetCountryId,
} from './countries'

export type PhoneFormValue = {
  countryId: string
  customCode: string
  phone: string
}

export type PhonePayloadFields = {
  phoneCountryCode: string
  phone: string
  /** E.164 when provided; `Not provided` when empty. */
  fullPhone: string
}

export const PHONE_NOT_PROVIDED = 'Not provided'

/** Keep only digits and spaces in the national number field. */
export function sanitizePhoneInput(raw: string): string {
  return raw.replace(/[^\d\s]/g, '').replace(/\s+/g, ' ')
}

export function normalizeDialCode(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, '')
  if (!trimmed) return ''
  const digits = trimmed.replace(/^\+/, '').replace(/[^\d]/g, '')
  return digits ? `+${digits}` : ''
}

export function dialCodeForValue(value: Pick<PhoneFormValue, 'countryId' | 'customCode'>): string {
  if (value.countryId === OTHER_COUNTRY_ID) {
    return normalizeDialCode(value.customCode)
  }
  if (!value.countryId) return ''
  return getCountryDialOption(value.countryId)?.code ?? ''
}

function nationalDigits(phone: string): string {
  return sanitizePhoneInput(phone).replace(/\D/g, '')
}

/**
 * Strip a leading dial-code prefix if the visitor typed it into the national field.
 */
export function stripLeadingDialCode(phone: string, dialCode: string): string {
  const digits = nationalDigits(phone)
  if (!digits) return ''
  const prefix = dialCode.replace(/^\+/, '')
  if (prefix && digits.startsWith(prefix) && digits.length > prefix.length) {
    return digits.slice(prefix.length)
  }
  return digits
}

function parsePreset(countryId: string, phone: string): PhoneNumber | undefined {
  if (!isPresetCountryId(countryId)) return undefined
  const national = nationalDigits(phone)
  if (!national) return undefined
  return (
    parsePhoneNumberFromString(national, countryId as CountryCode, metadata) ??
    undefined
  )
}

function parseCustom(dialCode: string, phone: string): PhoneNumber | undefined {
  const code = normalizeDialCode(dialCode)
  if (!code) return undefined
  const national = stripLeadingDialCode(phone, code)
  if (!national) return undefined
  return parsePhoneNumberFromString(`${code}${national}`, metadata) ?? undefined
}

/** Parse a form value into a libphonenumber PhoneNumber when possible. */
export function parsePhoneFormValue(value: PhoneFormValue): PhoneNumber | undefined {
  const phone = sanitizePhoneInput(value.phone).trim()
  if (!nationalDigits(phone)) return undefined

  if (value.countryId === OTHER_COUNTRY_ID) {
    return parseCustom(value.customCode, phone)
  }
  if (isPresetCountryId(value.countryId)) {
    return parsePreset(value.countryId, phone)
  }
  return undefined
}

/**
 * Build CRM-compatible phone fields.
 * Empty national number → fullPhone `Not provided`.
 * Caller must validate before submit; this still best-effort normalizes.
 */
export function buildPhonePayloadFields(value: PhoneFormValue): PhonePayloadFields {
  const phone = sanitizePhoneInput(value.phone).trim()
  const digits = nationalDigits(phone)
  if (!digits) {
    // Optional empty phone: do not persist a lone dial-code placeholder.
    return {
      phoneCountryCode: '',
      phone: '',
      fullPhone: PHONE_NOT_PROVIDED,
    }
  }

  const phoneCountryCode = dialCodeForValue(value)
  const parsed = parsePhoneFormValue({ ...value, phone })
  if (parsed?.isValid()) {
    return {
      phoneCountryCode: `+${parsed.countryCallingCode}`,
      phone: parsed.nationalNumber,
      fullPhone: parsed.format('E.164'),
    }
  }

  // Fallback for incomplete/invalid values (should be blocked by validatePhone).
  const national = phoneCountryCode
    ? stripLeadingDialCode(phone, phoneCountryCode)
    : digits
  return {
    phoneCountryCode,
    phone: national,
    fullPhone: phoneCountryCode ? `${phoneCountryCode}${national}` : `+${national}`,
  }
}
