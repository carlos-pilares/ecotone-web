import { isPresetCountryId } from './countries'

/**
 * Suggest a preset country from a BCP 47 language tag's region subtag.
 * Example: `en-GB` → `GB`, `es-PE` → `PE`, `en` → null.
 *
 * Uses only an explicit region subtag — does not infer from language alone
 * or from timezone.
 */
export function suggestCountryFromLocale(locale: string | null | undefined): string | null {
  if (!locale) return null
  const trimmed = locale.trim()
  if (!trimmed) return null

  try {
    // Do not call maximize() — that invents a region for language-only tags.
    const region = new Intl.Locale(trimmed).region
    if (!region) return null
    const upper = region.toUpperCase()
    return isPresetCountryId(upper) ? upper : null
  } catch {
    const match = trimmed.match(/[-_]([A-Za-z]{2})$/)
    if (!match?.[1]) return null
    const upper = match[1].toUpperCase()
    return isPresetCountryId(upper) ? upper : null
  }
}

/** Browser helper — uses `navigator.language` only. */
export function suggestCountryFromBrowser(): string | null {
  if (typeof navigator === 'undefined') return null
  return suggestCountryFromLocale(navigator.language)
}
