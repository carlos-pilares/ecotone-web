/** GA4 measurement ID from `NEXT_PUBLIC_GA_MEASUREMENT_ID` (inlined at build time). */
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? ''

/**
 * Google Ads ID (`AW-…`) added as an extra destination on the existing Google tag.
 * Conversions are imported from GA4 key events (e.g. `generate_lead`), so no
 * standalone Google Ads event snippets or synthetic page_view are used here.
 *
 * Resolution:
 * - `NEXT_PUBLIC_GOOGLE_ADS_ID` set (any value, incl. `""`) always wins — `""` disables.
 * - Otherwise the default `AW-16757365006` applies in Vercel **production only**.
 * - Preview/staging/development get no Ads tag unless the env var is set explicitly.
 */
const EXPLICIT_GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID
const IS_VERCEL_PRODUCTION = process.env.NEXT_PUBLIC_VERCEL_ENV === 'production'

export const GOOGLE_ADS_ID =
  EXPLICIT_GOOGLE_ADS_ID !== undefined
    ? EXPLICIT_GOOGLE_ADS_ID.trim()
    : IS_VERCEL_PRODUCTION
      ? 'AW-16757365006'
      : ''

/** Custom event parameters sent to GA4 (`gtag('event', …)`). */
export type GtagEventParams = Record<string, string | number | boolean | undefined>

/** GA4 / Ads conversion events that must never fire from local integration tests. */
const LOCAL_BLOCKED_CONVERSION_EVENTS = new Set(['generate_lead', 'enquiry_submit'])

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

function compactParams(params?: GtagEventParams): Record<string, string | number | boolean> | undefined {
  if (!params) return undefined
  const out: Record<string, string | number | boolean> = {}
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) out[key] = value
  }
  return Object.keys(out).length > 0 ? out : undefined
}

/**
 * True on Vercel Preview builds (`NEXT_PUBLIC_VERCEL_ENV=preview`).
 * Used to keep internal preview traffic out of production GA4 / Ads.
 * Production behaviour is unchanged.
 */
export function isVercelPreviewRuntime(): boolean {
  return process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview'
}

/**
 * True on local browser hosts only. Production hostnames are unaffected.
 * Used to block conversion pixels during controlled local integration tests.
 */
export function isLocalBrowserHost(): boolean {
  if (typeof window === 'undefined') return false
  const host = window.location.hostname
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]'
}

/** True when gtag is callable in the browser (GA script loaded). */
export function isGtagAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.gtag === 'function'
}

/**
 * Send a GA4 custom event. No-op in SSR, without a measurement ID, or if gtag is not loaded.
 * Conversion events (`generate_lead`, `enquiry_submit`) are also no-ops on localhost.
 *
 * @example
 * trackEvent('book_now_click', {
 *   experience: 'Soqtapata Pristine Immersion',
 *   location: 'hero',
 * })
 */
export function trackEvent(name: string, params?: GtagEventParams): void {
  if (!GA_MEASUREMENT_ID || typeof window === 'undefined') return
  if (isVercelPreviewRuntime()) return
  if (typeof window.gtag !== 'function') return

  const eventName = name.trim()
  if (!eventName) return
  if (isLocalBrowserHost() && LOCAL_BLOCKED_CONVERSION_EVENTS.has(eventName)) return

  const payload = compactParams(params)
  if (payload) {
    window.gtag('event', eventName, payload)
  } else {
    window.gtag('event', eventName)
  }
}
