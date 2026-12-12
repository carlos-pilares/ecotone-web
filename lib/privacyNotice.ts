/**
 * Privacy notice shown on website enquiry forms. Versioned like marketing consent: never edit a
 * published version in place, so `privacyNoticeVersion` always maps to the exact text shown.
 * Every version links to /privacy-policy after the text.
 */
export const PRIVACY_NOTICE_WORDING = {
  /** Previous per-campaign notices (Manu Conservation Volunteer, Manu Field Crew 2027). */
  '2026-08-24': {
    manu_conservation_volunteer:
      "We'll use your details to show your field offer, respond to your enquiry and manage your Manu Field Crew application.",
    manu_field_crew_2027: "We'll use your details to share the programme and help you plan your experience.",
  },
  /** Standard notice for all five enquiry forms. */
  '2026-12-11': {
    all_forms: "We'll use your details to respond to your enquiry and help you plan your experience.",
  },
} as const

export const PRIVACY_NOTICE_VERSION = '2026-12-11'

export const PRIVACY_NOTICE_TEXT = PRIVACY_NOTICE_WORDING[PRIVACY_NOTICE_VERSION].all_forms
