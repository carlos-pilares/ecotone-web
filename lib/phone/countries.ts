export const OTHER_COUNTRY_ID = 'OTHER' as const

export type CountryDialOption = {
  id: string
  code: string
  flag: string
  name: string
}

/**
 * Preset dial-code list shared by campaign lead forms.
 * `OTHER` lets the visitor enter a custom dial code.
 */
export const COUNTRY_DIAL_OPTIONS: readonly CountryDialOption[] = [
  { id: 'PE', code: '+51', flag: '🇵🇪', name: 'Peru' },
  { id: 'US', code: '+1', flag: '🇺🇸', name: 'United States' },
  { id: 'CA', code: '+1', flag: '🇨🇦', name: 'Canada' },
  { id: 'GB', code: '+44', flag: '🇬🇧', name: 'United Kingdom' },
  { id: 'FR', code: '+33', flag: '🇫🇷', name: 'France' },
  { id: 'ES', code: '+34', flag: '🇪🇸', name: 'Spain' },
  { id: 'DE', code: '+49', flag: '🇩🇪', name: 'Germany' },
  { id: 'CH', code: '+41', flag: '🇨🇭', name: 'Switzerland' },
  { id: 'IT', code: '+39', flag: '🇮🇹', name: 'Italy' },
  { id: 'NL', code: '+31', flag: '🇳🇱', name: 'Netherlands' },
  { id: 'BE', code: '+32', flag: '🇧🇪', name: 'Belgium' },
  { id: 'MX', code: '+52', flag: '🇲🇽', name: 'Mexico' },
  { id: 'AR', code: '+54', flag: '🇦🇷', name: 'Argentina' },
  { id: 'BR', code: '+55', flag: '🇧🇷', name: 'Brazil' },
  { id: 'CL', code: '+56', flag: '🇨🇱', name: 'Chile' },
  { id: 'CO', code: '+57', flag: '🇨🇴', name: 'Colombia' },
  { id: 'AU', code: '+61', flag: '🇦🇺', name: 'Australia' },
  { id: 'JP', code: '+81', flag: '🇯🇵', name: 'Japan' },
  { id: 'CN', code: '+86', flag: '🇨🇳', name: 'China' },
  { id: OTHER_COUNTRY_ID, code: '', flag: '', name: 'Other / custom code' },
] as const

const PRESET_IDS = new Set(
  COUNTRY_DIAL_OPTIONS.filter((item) => item.id !== OTHER_COUNTRY_ID).map((item) => item.id),
)

export function isPresetCountryId(countryId: string): boolean {
  return PRESET_IDS.has(countryId)
}

export function getCountryDialOption(countryId: string): CountryDialOption | undefined {
  return COUNTRY_DIAL_OPTIONS.find((item) => item.id === countryId)
}
