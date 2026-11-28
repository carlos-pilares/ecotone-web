export {
  COUNTRY_DIAL_OPTIONS,
  OTHER_COUNTRY_ID,
  getCountryDialOption,
  isPresetCountryId,
  type CountryDialOption,
} from './countries'

export {
  PHONE_NOT_PROVIDED,
  buildPhonePayloadFields,
  dialCodeForValue,
  normalizeDialCode,
  parsePhoneFormValue,
  sanitizePhoneInput,
  stripLeadingDialCode,
  type PhoneFormValue,
  type PhonePayloadFields,
} from './normalize'

export {
  suggestCountryFromBrowser,
  suggestCountryFromLocale,
} from './suggestCountry'

export {
  PHONE_ERROR_COUNTRY_REQUIRED,
  PHONE_ERROR_CUSTOM_CODE,
  PHONE_ERROR_INVALID,
  parsePhoneFieldsFromPayload,
  validateAndBuildPhonePayload,
  validatePhone,
  type PhoneValidationResult,
} from './validate'
