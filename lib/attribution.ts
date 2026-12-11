import { readStoredConsent, type ConsentChoice } from '@/lib/consent'
import type { EnquiryPayload } from '@/lib/enquiryPayload'

/**
 * Shared website attribution (UTMs + Google Ads click IDs) for every enquiry form.
 *
 * A "touch" is the set of attribution parameters seen on one landing URL. It is kept in memory
 * for the page session (survives client-side navigation) and persisted to localStorage only when
 * the visitor has granted cookie consent. Nothing is inferred when no parameters are present.
 */

export const ATTRIBUTION_PARAM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'gclid',
  'gbraid',
  'wbraid',
] as const

export type AttributionParamKey = (typeof ATTRIBUTION_PARAM_KEYS)[number]
/** Only non-empty values are present. */
export type AttributionParams = Partial<Record<AttributionParamKey, string>>

export const ATTRIBUTION_STORAGE_KEY = 'ecotone_attribution'
/** Persisted touches expire 30 days after they were captured. */
export const ATTRIBUTION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000

const MAX_VALUE_LENGTH = 200
const MAX_URL_LENGTH = 1000

export type AttributionTouch = {
  v: 1
  params: AttributionParams
  landingPage: string
  capturedAt: string
}

/** Attribution sent with an enquiry and preserved in `raw_payload`. */
export type EnquiryAttribution = {
  utmSource: string
  utmMedium: string
  utmCampaign: string
  utmContent: string
  utmTerm: string
  gclid: string
  gbraid: string
  wbraid: string
  /** URL where the attributed visit landed. */
  landingPage: string
  capturedAt: string
  /** `current_url`: parameters on the submit page; `stored_touch`: carried from an earlier page. */
  origin: 'current_url' | 'stored_touch'
}

export function sanitizeAttributionValue(value: unknown, maxLength = MAX_VALUE_LENGTH): string {
  if (typeof value !== 'string') return ''
  return value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLength)
}

/** First non-empty value per key (a duplicated key keeps the earliest value). */
export function readAttributionParams(search: string): AttributionParams {
  const params = new URLSearchParams(search)
  const out: AttributionParams = {}
  for (const key of ATTRIBUTION_PARAM_KEYS) {
    const value = params
      .getAll(key)
      .map((v) => sanitizeAttributionValue(v))
      .find((v) => v !== '')
    if (value) out[key] = value
  }
  return out
}

/** Campaign parameters on the current URL with '' for missing keys (analytics event shape). */
export function readUrlCampaignParams(): Record<AttributionParamKey, string> {
  const found = typeof window === 'undefined' ? {} : readAttributionParams(window.location.search)
  return Object.fromEntries(ATTRIBUTION_PARAM_KEYS.map((k) => [k, found[k] ?? ''])) as Record<
    AttributionParamKey,
    string
  >
}

function hasParams(params: AttributionParams): boolean {
  return Object.keys(params).length > 0
}

/**
 * A URL repeating values already stored (e.g. a reload, or Google's url_passthrough click ID)
 * keeps the existing touch. Any new or different value starts a new touch, replacing the old one
 * as a unit so sources and campaigns from different visits are never mixed.
 */
export function nextAttributionTouch(
  current: AttributionTouch | null,
  incoming: AttributionParams,
  landingPage: string,
  nowIso: string,
): AttributionTouch | null {
  if (!hasParams(incoming)) return current
  if (current) {
    const sameTouch = (Object.entries(incoming) as Array<[AttributionParamKey, string]>).every(
      ([key, value]) => current.params[key] === value,
    )
    if (sameTouch) return current
  }
  return { v: 1, params: { ...incoming }, landingPage: landingPage.slice(0, MAX_URL_LENGTH), capturedAt: nowIso }
}

export function isAttributionTouchExpired(touch: AttributionTouch, nowMs: number): boolean {
  const captured = Date.parse(touch.capturedAt)
  return !Number.isFinite(captured) || nowMs - captured > ATTRIBUTION_MAX_AGE_MS || captured - nowMs > 60_000
}

export function parseStoredAttributionTouch(raw: string | null): AttributionTouch | null {
  if (!raw) return null
  try {
    const data = JSON.parse(raw) as Partial<AttributionTouch>
    if (data?.v !== 1 || typeof data.params !== 'object' || data.params === null) return null
    const params: AttributionParams = {}
    for (const key of ATTRIBUTION_PARAM_KEYS) {
      const value = sanitizeAttributionValue((data.params as Record<string, unknown>)[key])
      if (value) params[key] = value
    }
    if (!hasParams(params)) return null
    return {
      v: 1,
      params,
      landingPage: sanitizeAttributionValue(data.landingPage, MAX_URL_LENGTH),
      capturedAt: sanitizeAttributionValue(data.capturedAt),
    }
  } catch {
    return null
  }
}

export function toEnquiryAttribution(
  touch: AttributionTouch,
  origin: EnquiryAttribution['origin'],
): EnquiryAttribution {
  const p = touch.params
  return {
    utmSource: p.utm_source ?? '',
    utmMedium: p.utm_medium ?? '',
    utmCampaign: p.utm_campaign ?? '',
    utmContent: p.utm_content ?? '',
    utmTerm: p.utm_term ?? '',
    gclid: p.gclid ?? '',
    gbraid: p.gbraid ?? '',
    wbraid: p.wbraid ?? '',
    landingPage: touch.landingPage,
    capturedAt: touch.capturedAt,
    origin,
  }
}

const CAMPAIGN_PAYLOAD_FIELDS = [
  'utmSource',
  'utmMedium',
  'utmCampaign',
  'utmTerm',
  'utmContent',
  'gclid',
  'gbraid',
  'wbraid',
] as const

/**
 * Attach attribution to an enquiry payload. Campaign payloads keep any non-empty top-level UTM /
 * click-ID values and only fill empty ones from the touch.
 */
export function withEnquiryAttribution(
  payload: EnquiryPayload,
  attribution: EnquiryAttribution | null,
): EnquiryPayload {
  if (!attribution) return payload
  if (payload.kind === 'wonder_beyond_the_wonder' || payload.kind === 'manu_conservation_volunteer') {
    const filled = { ...payload, attribution }
    for (const field of CAMPAIGN_PAYLOAD_FIELDS) {
      if (!filled[field].trim()) filled[field] = attribution[field]
    }
    return filled
  }
  return { ...payload, attribution }
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export type AttributionEnvironment = {
  getSearch(): string
  getHref(): string
  getStorage(): StorageLike | null
  consentGranted(): boolean
  now(): number
}

export function createAttributionStore(env: AttributionEnvironment) {
  let memory: AttributionTouch | null = null

  function readPersisted(): AttributionTouch | null {
    if (!env.consentGranted()) {
      persist(null)
      return null
    }
    try {
      return parseStoredAttributionTouch(env.getStorage()?.getItem(ATTRIBUTION_STORAGE_KEY) ?? null)
    } catch {
      return null
    }
  }

  function persist(touch: AttributionTouch | null) {
    try {
      const storage = env.getStorage()
      if (!storage) return
      if (touch && env.consentGranted()) storage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(touch))
      else storage.removeItem(ATTRIBUTION_STORAGE_KEY)
    } catch {
      // Storage can be unavailable (private mode, quota); in-memory attribution still works.
    }
  }

  function current(): AttributionTouch | null {
    const touch = memory ?? readPersisted()
    if (touch && isAttributionTouchExpired(touch, env.now())) {
      memory = null
      persist(null)
      return null
    }
    memory = touch
    return touch
  }

  function capture(): AttributionTouch | null {
    const existing = current()
    const incoming = readAttributionParams(env.getSearch())
    const next = nextAttributionTouch(existing, incoming, env.getHref(), new Date(env.now()).toISOString())
    if (next !== existing) {
      memory = next
      persist(next)
    }
    return next
  }

  return {
    capture,
    getEnquiryAttribution(): EnquiryAttribution | null {
      const touch = capture()
      if (!touch) return null
      return toEnquiryAttribution(touch, hasParams(readAttributionParams(env.getSearch())) ? 'current_url' : 'stored_touch')
    },
    /** Granted: persist the in-memory touch. Denied: remove anything persisted. */
    syncConsent(choice: ConsentChoice) {
      if (choice === 'granted') persist(current())
      else {
        try {
          env.getStorage()?.removeItem(ATTRIBUTION_STORAGE_KEY)
        } catch {
          // ignore
        }
      }
    },
  }
}

type AttributionStore = ReturnType<typeof createAttributionStore>
let browserStore: AttributionStore | null = null

function getBrowserStore(): AttributionStore | null {
  if (typeof window === 'undefined') return null
  browserStore ??= createAttributionStore({
    getSearch: () => window.location.search,
    getHref: () => window.location.href,
    getStorage: () => window.localStorage,
    consentGranted: () => readStoredConsent() === 'granted',
    now: () => Date.now(),
  })
  return browserStore
}

export function captureAttribution(): void {
  getBrowserStore()?.capture()
}

export function getEnquiryAttribution(): EnquiryAttribution | null {
  return getBrowserStore()?.getEnquiryAttribution() ?? null
}

export function syncAttributionWithConsent(choice: ConsentChoice): void {
  getBrowserStore()?.syncConsent(choice)
}
