/**
 * Promotional marketing consent for website enquiry forms.
 *
 * Separate from enquiry-related replies (preferred contact channel) and from cookie consent
 * (`ecotone_consent`). Neither of those implies marketing consent.
 *
 * Wording is versioned: never edit a published version in place. Add a new version and point
 * `MARKETING_CONSENT_VERSION` at it so stored evidence always matches what was shown.
 */

export const MARKETING_CONSENT_OPTIONS = ['email_whatsapp', 'email', 'whatsapp'] as const

export type MarketingConsentSelection = (typeof MARKETING_CONSENT_OPTIONS)[number]

export type MarketingConsentWording = {
  title: string
  body: string
  options: Record<MarketingConsentSelection, string>
  supportingText: string
}

export const MARKETING_CONSENT_WORDING = {
  '2026-12-11': {
    title: 'Unlock exclusive offers.',
    body: 'Be the first to receive exclusive offers, special rates and early access to new Ecotone experiences.',
    options: {
      email_whatsapp: 'Email + WhatsApp',
      email: 'Email only',
      whatsapp: 'WhatsApp only',
    },
    supportingText: 'Optional. Opt out at any time.',
  },
} as const satisfies Record<string, MarketingConsentWording>

export type MarketingConsentVersion = keyof typeof MARKETING_CONSENT_WORDING

export const MARKETING_CONSENT_VERSION: MarketingConsentVersion = '2026-12-11'

export function isMarketingConsentSelection(value: unknown): value is MarketingConsentSelection {
  return typeof value === 'string' && (MARKETING_CONSENT_OPTIONS as readonly string[]).includes(value)
}

export function selectionRequiresWhatsapp(selection: MarketingConsentSelection | null): boolean {
  return selection === 'email_whatsapp' || selection === 'whatsapp'
}

/** `false` means no new consent was given — it is not a withdrawal of an earlier consent. */
export function marketingPermissionsFromSelection(selection: MarketingConsentSelection | null): {
  email: boolean
  whatsapp: boolean
} {
  return {
    email: selection === 'email_whatsapp' || selection === 'email',
    whatsapp: selection === 'email_whatsapp' || selection === 'whatsapp',
  }
}

/** What the browser sends. The server derives permissions, timestamp and wording itself. */
export type MarketingConsentClientInput = {
  selection: MarketingConsentSelection | null
  version: MarketingConsentVersion
}

export function buildMarketingConsentInput(selection: MarketingConsentSelection | null): MarketingConsentClientInput {
  return { selection, version: MARKETING_CONSENT_VERSION }
}

/** Stored evidence (`payload.marketingConsent`, preserved in `raw_payload`). */
export type MarketingConsentRecord = {
  email: boolean
  whatsapp: boolean
  selection: MarketingConsentSelection | null
  version: MarketingConsentVersion
  /** Server-generated UTC timestamp. */
  recordedAt: string
  source: 'website'
  /** Exact wording shown for this version; `selectedLabel` is the option the visitor chose. */
  wording: MarketingConsentWording & { selectedLabel: string | null }
  /** Set when the server refused part of the selection, e.g. WhatsApp without a valid phone. */
  whatsappRejectedReason?: 'no_valid_phone'
}

/**
 * Server-side: validate the client input and build the stored record.
 * Returns `undefined` when the form did not send a recognised consent block (no evidence recorded).
 */
export function finalizeMarketingConsent(
  input: unknown,
  context: { hasValidPhone: boolean; now?: Date },
): MarketingConsentRecord | undefined {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return undefined
  const raw = input as Record<string, unknown>
  const version = raw.version
  if (typeof version !== 'string' || !(version in MARKETING_CONSENT_WORDING)) return undefined
  const typedVersion = version as MarketingConsentVersion
  if (raw.selection !== null && !isMarketingConsentSelection(raw.selection)) return undefined
  const selection = raw.selection as MarketingConsentSelection | null

  const permissions = marketingPermissionsFromSelection(selection)
  const wording = MARKETING_CONSENT_WORDING[typedVersion]
  const record: MarketingConsentRecord = {
    ...permissions,
    selection,
    version: typedVersion,
    recordedAt: (context.now ?? new Date()).toISOString(),
    source: 'website',
    wording: { ...wording, options: { ...wording.options }, selectedLabel: selection ? wording.options[selection] : null },
  }
  if (permissions.whatsapp && !context.hasValidPhone) {
    record.whatsapp = false
    record.whatsappRejectedReason = 'no_valid_phone'
  }
  return record
}
