import type { ExperienceBookingSummary } from '@/components/booking/types'
import {
  ATTRIBUTION_PARAM_KEYS,
  sanitizeAttributionValue,
  type EnquiryAttribution,
} from '@/lib/attribution'
import { finalizeMarketingConsent, type MarketingConsentRecord } from '@/lib/marketingConsent'
import { parsePhoneFieldsFromPayload } from '@/lib/phone'

/** Privacy notice evidence: the notice version shown and when it was first rendered. */
type PrivacyNoticeFields = {
  privacyNoticeVersion?: string
  privacyNoticeShownAt?: string
}

/** Server-built marketing consent record; absent when the form sent no consent block. */
type MarketingConsentField = {
  marketingConsent?: MarketingConsentRecord
}

/** General “Plan journey” modal — email channel submission. */
export type PlanJourneyEnquiryPayload = {
  kind: 'plan_journey'
  fullName: string
  travellerType: string | null
  travellerTypeTitle: string | null
  season: string | null
  seasonLine: string | null
  partySize: number
  contactChannel: 'email'
  email: string
  emailMessage: string
  /** Page URL where the lead was submitted (`window.location.href`). */
  pageUrl: string
  attribution?: EnquiryAttribution
} & PrivacyNoticeFields &
  MarketingConsentField

/** “Book this experience” modal — email channel submission. */
export type BookExperienceEnquiryPayload = {
  kind: 'book_experience'
  name: string
  approxTravelDate: string
  partySize: number
  contactChannel: 'email'
  email: string
  emailMessage: string
  experienceSummary: ExperienceBookingSummary
  /** Page URL where the lead was submitted (`window.location.href`). */
  pageUrl: string
  attribution?: EnquiryAttribution
} & PrivacyNoticeFields &
  MarketingConsentField

/** Wonder Beyond the Wonder campaign modal — WhatsApp / form lead. */
export type WonderBeyondEnquiryPayload = {
  kind: 'wonder_beyond_the_wonder'
  flowType: 'wonder_beyond_the_wonder'
  flowLabel: 'Wonder Beyond the Wonder'
  fullName: string
  email: string
  phoneCountryCode: string
  phone: string
  /** E.164 phone (`+51999888777`) or `Not provided`. */
  fullPhone: string
  travelTiming: string
  groupSize: string
  interest: string
  contactChannel: 'whatsapp' | 'form'
  source: string
  pageUrl: string
  utmSource: string
  utmMedium: string
  utmCampaign: string
  utmTerm: string
  utmContent: string
  gclid: string
  gbraid: string
  wbraid: string
  attribution?: EnquiryAttribution
} & PrivacyNoticeFields &
  MarketingConsentField

/** Manu Conservation Volunteer campaign modal — form lead. */
export type ManuConservationVolunteerEnquiryPayload = {
  kind: 'manu_conservation_volunteer'
  flowType: 'manu_conservation_volunteer'
  flowLabel: 'Manu Conservation Volunteer'
  fullName: string
  email: string
  phoneCountryCode: string
  phone: string
  fullPhone: string
  /** When they would like to join, e.g. September 2026 / Early 2027 */
  travelTiming: string
  /** Party size: Just me / 2 / 3–4 / 5+ */
  groupSize: string
  contactChannel: 'form'
  source: string
  pageUrl: string
  utmSource: string
  utmMedium: string
  utmCampaign: string
  utmTerm: string
  utmContent: string
  gclid: string
  gbraid: string
  wbraid: string
  basePrice: number
  discountPercent: number
  offerPrice: number
  duration: string
  privacyNoticeVersion: string
  privacyNoticeShownAt: string
  attribution?: EnquiryAttribution
} & MarketingConsentField

export type EnquiryPayload =
  | PlanJourneyEnquiryPayload
  | BookExperienceEnquiryPayload
  | WonderBeyondEnquiryPayload
  | ManuConservationVolunteerEnquiryPayload

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x)
}

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function parseExperienceSummary(sum: unknown): ExperienceBookingSummary | null {
  if (!isRecord(sum)) return null
  const experienceName = sum.experienceName
  const imageSrc = sum.imageSrc
  const route = sum.route
  const duration = sum.duration
  const programType = sum.programType
  const priceLine = sum.priceLine
  if (
    typeof experienceName !== 'string' ||
    typeof imageSrc !== 'string' ||
    typeof route !== 'string' ||
    typeof duration !== 'string' ||
    typeof programType !== 'string' ||
    typeof priceLine !== 'string'
  ) {
    return null
  }
  const out: ExperienceBookingSummary = {
    experienceName,
    imageSrc,
    route,
    duration,
    programType,
    priceLine,
  }
  if (typeof sum.imageAlt === 'string') out.imageAlt = sum.imageAlt
  if (typeof sum.priceSub === 'string') out.priceSub = sum.priceSub
  return out
}

/**
 * Normalize phone for payload / notes.
 * Returns E.164 when the number is valid, otherwise `Not provided`.
 * Invalid numbers must be rejected by `parseEnquiryPayload` before CRM write.
 */
export function formatWonderBeyondPhoneDisplay(
  phoneCountryCode: string,
  phone: string,
): string {
  const result = parsePhoneFieldsFromPayload({ phoneCountryCode, phone })
  if (!result.ok) return 'Not provided'
  return result.fields.fullPhone
}

export function buildWonderBeyondSheetNotes(payload: WonderBeyondEnquiryPayload): string {
  const phone =
    payload.fullPhone.trim() ||
    formatWonderBeyondPhoneDisplay(payload.phoneCountryCode, payload.phone)
  const interest = payload.interest.trim() || 'Not sure yet'
  return [
    `Phone: ${phone}`,
    `Interest: ${interest}`,
    `Submission method: ${payload.contactChannel}`,
    'Campaign: Wonder Beyond the Wonder',
  ].join('\n')
}

export function buildManuVolunteerSheetNotes(payload: ManuConservationVolunteerEnquiryPayload): string {
  const phone =
    payload.fullPhone.trim() ||
    formatWonderBeyondPhoneDisplay(payload.phoneCountryCode, payload.phone)
  return [
    `Phone: ${phone}`,
    `Join timing: ${payload.travelTiming}`,
    `Group size: ${payload.groupSize}`,
    `Submission method: ${payload.contactChannel}`,
    'Campaign: Manu Conservation Volunteer',
  ].join('\n')
}

const ATTRIBUTION_FIELD_BY_PARAM = {
  utm_source: 'utmSource',
  utm_medium: 'utmMedium',
  utm_campaign: 'utmCampaign',
  utm_content: 'utmContent',
  utm_term: 'utmTerm',
  gclid: 'gclid',
  gbraid: 'gbraid',
  wbraid: 'wbraid',
} as const

/** Optional client attribution; dropped unless it carries at least one UTM or click ID. */
function parseAttribution(input: unknown): { attribution?: EnquiryAttribution } {
  if (!isRecord(input)) return {}
  const origin = input.origin === 'current_url' || input.origin === 'stored_touch' ? input.origin : null
  if (!origin) return {}
  const attribution: EnquiryAttribution = {
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
    utmContent: '',
    utmTerm: '',
    gclid: '',
    gbraid: '',
    wbraid: '',
    landingPage: sanitizeAttributionValue(input.landingPage, 1000),
    capturedAt: sanitizeAttributionValue(input.capturedAt),
    origin,
  }
  let hasEvidence = false
  for (const key of ATTRIBUTION_PARAM_KEYS) {
    const field = ATTRIBUTION_FIELD_BY_PARAM[key]
    attribution[field] = sanitizeAttributionValue(input[field])
    if (attribution[field]) hasEvidence = true
  }
  return hasEvidence ? { attribution } : {}
}

function parsePrivacyNotice(input: Record<string, unknown>): PrivacyNoticeFields {
  const privacyNoticeVersion = asTrimmedString(input.privacyNoticeVersion)
  const privacyNoticeShownAt = asTrimmedString(input.privacyNoticeShownAt)
  return privacyNoticeVersion && privacyNoticeShownAt ? { privacyNoticeVersion, privacyNoticeShownAt } : {}
}

/** WhatsApp consent needs a valid phone on the enquiry; plan / book forms collect none. */
function parseMarketingConsent(input: unknown, hasValidPhone: boolean, now?: Date): MarketingConsentField {
  const marketingConsent = finalizeMarketingConsent(input, { hasValidPhone, now })
  return marketingConsent ? { marketingConsent } : {}
}

/** Parse and validate POST JSON. Returns null if invalid. */
export function parseEnquiryPayload(input: unknown, options: { now?: Date } = {}): EnquiryPayload | null {
  if (!isRecord(input)) return null
  const consent = (hasValidPhone: boolean) => parseMarketingConsent(input.marketingConsent, hasValidPhone, options.now)

  if (input.kind === 'plan_journey') {
    if (input.contactChannel !== 'email') return null
    const partySize = Number(input.partySize)
    if (!Number.isFinite(partySize) || partySize < 1) return null
    if (typeof input.fullName !== 'string' || typeof input.email !== 'string') return null
    return {
      kind: 'plan_journey',
      fullName: input.fullName,
      travellerType: typeof input.travellerType === 'string' ? input.travellerType : null,
      travellerTypeTitle: typeof input.travellerTypeTitle === 'string' ? input.travellerTypeTitle : null,
      season: typeof input.season === 'string' ? input.season : null,
      seasonLine: typeof input.seasonLine === 'string' ? input.seasonLine : null,
      partySize,
      contactChannel: 'email',
      email: input.email,
      emailMessage: typeof input.emailMessage === 'string' ? input.emailMessage : '',
      pageUrl: asTrimmedString(input.pageUrl),
      ...parseAttribution(input.attribution),
      ...parsePrivacyNotice(input),
      ...consent(false),
    }
  }

  if (input.kind === 'book_experience') {
    if (input.contactChannel !== 'email') return null
    const partySize = Number(input.partySize)
    if (!Number.isFinite(partySize) || partySize < 1) return null
    if (typeof input.name !== 'string' || typeof input.approxTravelDate !== 'string' || typeof input.email !== 'string') {
      return null
    }
    const experienceSummary = parseExperienceSummary(input.experienceSummary)
    if (!experienceSummary) return null
    return {
      kind: 'book_experience',
      name: input.name,
      approxTravelDate: input.approxTravelDate,
      partySize,
      contactChannel: 'email',
      email: input.email,
      emailMessage: typeof input.emailMessage === 'string' ? input.emailMessage : '',
      experienceSummary,
      pageUrl: asTrimmedString(input.pageUrl),
      ...parseAttribution(input.attribution),
      ...parsePrivacyNotice(input),
      ...consent(false),
    }
  }

  if (input.kind === 'wonder_beyond_the_wonder') {
    const contactChannel = input.contactChannel
    if (contactChannel !== 'whatsapp' && contactChannel !== 'form') return null

    const fullName = asTrimmedString(input.fullName)
    const email = asTrimmedString(input.email)
    const travelTiming = asTrimmedString(input.travelTiming)
    const groupSize = asTrimmedString(input.groupSize)
    if (!fullName || !email || !travelTiming || !groupSize) return null

    const phoneFields = parsePhoneFieldsFromPayload({
      phoneCountryCode: input.phoneCountryCode,
      phone: input.phone,
    })
    if (!phoneFields.ok) return null

    return {
      kind: 'wonder_beyond_the_wonder',
      flowType: 'wonder_beyond_the_wonder',
      flowLabel: 'Wonder Beyond the Wonder',
      fullName,
      email,
      phoneCountryCode: phoneFields.fields.phoneCountryCode,
      phone: phoneFields.fields.phone,
      fullPhone: phoneFields.fields.fullPhone,
      travelTiming,
      groupSize,
      interest: asTrimmedString(input.interest),
      contactChannel,
      source: asTrimmedString(input.source) || 'wonder-beyond-the-wonder-landing',
      pageUrl: asTrimmedString(input.pageUrl),
      utmSource: asTrimmedString(input.utmSource),
      utmMedium: asTrimmedString(input.utmMedium),
      utmCampaign: asTrimmedString(input.utmCampaign),
      utmTerm: asTrimmedString(input.utmTerm),
      utmContent: asTrimmedString(input.utmContent),
      gclid: asTrimmedString(input.gclid),
      gbraid: asTrimmedString(input.gbraid),
      wbraid: asTrimmedString(input.wbraid),
      ...parseAttribution(input.attribution),
      ...parsePrivacyNotice(input),
      ...consent(Boolean(phoneFields.fields.phone)),
    }
  }

  if (input.kind === 'manu_conservation_volunteer') {
    if (input.contactChannel !== 'form') return null

    const fullName = asTrimmedString(input.fullName)
    const email = asTrimmedString(input.email)
    const travelTiming = asTrimmedString(input.travelTiming)
    const groupSize = asTrimmedString(input.groupSize)
    if (!fullName || !email || !travelTiming || !groupSize) return null

    const phoneFields = parsePhoneFieldsFromPayload({
      phoneCountryCode: input.phoneCountryCode,
      phone: input.phone,
    })
    if (!phoneFields.ok) return null

    const basePrice = Number(input.basePrice)
    const discountPercent = Number(input.discountPercent)
    const offerPrice = Number(input.offerPrice)
    const duration = asTrimmedString(input.duration)
    const privacyNoticeVersion = asTrimmedString(input.privacyNoticeVersion)
    const privacyNoticeShownAt = asTrimmedString(input.privacyNoticeShownAt)
    if (
      !Number.isFinite(basePrice) ||
      !Number.isFinite(discountPercent) ||
      !Number.isFinite(offerPrice) ||
      !duration ||
      !privacyNoticeVersion ||
      !privacyNoticeShownAt
    ) {
      return null
    }

    return {
      kind: 'manu_conservation_volunteer',
      flowType: 'manu_conservation_volunteer',
      flowLabel: 'Manu Conservation Volunteer',
      fullName,
      email,
      phoneCountryCode: phoneFields.fields.phoneCountryCode,
      phone: phoneFields.fields.phone,
      fullPhone: phoneFields.fields.fullPhone,
      travelTiming,
      groupSize,
      contactChannel: 'form',
      source: asTrimmedString(input.source) || 'manu-conservation-volunteer-landing',
      pageUrl: asTrimmedString(input.pageUrl),
      utmSource: asTrimmedString(input.utmSource),
      utmMedium: asTrimmedString(input.utmMedium),
      utmCampaign: asTrimmedString(input.utmCampaign),
      utmTerm: asTrimmedString(input.utmTerm),
      utmContent: asTrimmedString(input.utmContent),
      gclid: asTrimmedString(input.gclid),
      gbraid: asTrimmedString(input.gbraid),
      wbraid: asTrimmedString(input.wbraid),
      basePrice,
      discountPercent,
      offerPrice,
      duration,
      privacyNoticeVersion,
      privacyNoticeShownAt,
      ...parseAttribution(input.attribution),
      ...consent(Boolean(phoneFields.fields.phone)),
    }
  }

  return null
}

export function getEnquiryEmailSubject(payload: EnquiryPayload): string {
  if (payload.kind === 'plan_journey') return 'New enquiry: Plan journey'
  if (payload.kind === 'wonder_beyond_the_wonder') return 'New Wonder Beyond the Wonder lead'
  if (payload.kind === 'manu_conservation_volunteer') return 'New Manu Conservation Volunteer lead'
  return `New enquiry: Book experience — ${payload.experienceSummary.experienceName}`
}

export function formatEnquiryEmailBody(payload: EnquiryPayload, submittedAtIso?: string): string {
  if (payload.kind === 'plan_journey') {
    return [
      'New enquiry — Plan journey (email)',
      '',
      `Name: ${payload.fullName}`,
      `Email: ${payload.email}`,
      `Traveller type: ${payload.travellerTypeTitle ?? payload.travellerType ?? '—'}`,
      `Season: ${payload.seasonLine ?? payload.season ?? '—'}`,
      `Party size: ${payload.partySize}`,
      '',
      'Message:',
      payload.emailMessage.trim() || '—',
    ].join('\n')
  }

  if (payload.kind === 'wonder_beyond_the_wonder') {
    const phone =
      payload.fullPhone.trim() ||
      formatWonderBeyondPhoneDisplay(payload.phoneCountryCode, payload.phone)
    const interest = payload.interest.trim() || 'Not sure yet'
    const submittedAt = submittedAtIso ?? new Date().toISOString()
    return [
      'New campaign lead: Wonder Beyond the Wonder',
      '',
      'Full name:',
      payload.fullName,
      '',
      'Email:',
      payload.email,
      '',
      'Phone:',
      phone,
      '',
      'Travel timing:',
      payload.travelTiming,
      '',
      'Group size:',
      payload.groupSize,
      '',
      'Interest:',
      interest,
      '',
      'Contact via:',
      payload.contactChannel,
      '',
      'Submitted at:',
      submittedAt,
      '',
      'Page URL:',
      payload.pageUrl || '—',
    ].join('\n')
  }

  if (payload.kind === 'manu_conservation_volunteer') {
    const phone =
      payload.fullPhone.trim() ||
      formatWonderBeyondPhoneDisplay(payload.phoneCountryCode, payload.phone)
    const submittedAt = submittedAtIso ?? new Date().toISOString()
    return [
      'New campaign lead: Manu Conservation Volunteer',
      '',
      'Full name:',
      payload.fullName,
      '',
      'Email:',
      payload.email,
      '',
      'Phone:',
      phone,
      '',
      'Join timing:',
      payload.travelTiming,
      '',
      'Group size:',
      payload.groupSize,
      '',
      'Contact via:',
      payload.contactChannel,
      '',
      'Submitted at:',
      submittedAt,
      '',
      'Page URL:',
      payload.pageUrl || '—',
    ].join('\n')
  }

  const s = payload.experienceSummary
  return [
    'New enquiry — Book experience (email)',
    '',
    `Experience: ${s.experienceName}`,
    `${s.programType} · ${s.route} · ${s.duration}`,
    `Price: ${s.priceLine}${s.priceSub ? ` ${s.priceSub}` : ''}`,
    '',
    `Guest name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Approx. travel date: ${payload.approxTravelDate}`,
    `Party size: ${payload.partySize}`,
    '',
    'Message:',
    payload.emailMessage.trim() || '—',
  ].join('\n')
}
