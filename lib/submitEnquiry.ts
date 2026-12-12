import { getEnquiryAttribution, withEnquiryAttribution } from '@/lib/attribution'
import type { EnquiryPayload } from '@/lib/enquiryPayload'
import type { MarketingConsentClientInput } from '@/lib/marketingConsent'

export type SubmitEnquiryResult =
  | { ok: true; leadId: string }
  | { ok: false; leadId?: undefined }

export type SubmitEnquiryOptions = {
  /** Marketing opt-in shown on the form; the server turns it into the stored consent record. */
  marketingConsent?: MarketingConsentClientInput
}

/** Fire-and-forget POST to `/api/enquiry`; errors are swallowed so UX never blocks. */
export function submitEnquiryInBackground(payload: EnquiryPayload, options?: SubmitEnquiryOptions): void {
  if (typeof window === 'undefined') return
  void submitEnquiry(payload, options).catch(() => {})
}

/** Awaitable POST to `/api/enquiry`. Returns lead id when the API responds with `{ ok: true }`. */
export async function submitEnquiry(payload: EnquiryPayload, options?: SubmitEnquiryOptions): Promise<SubmitEnquiryResult> {
  if (typeof window === 'undefined') return { ok: false }
  const body = {
    ...withEnquiryAttribution(payload, getEnquiryAttribution()),
    ...(options?.marketingConsent ? { marketingConsent: options.marketingConsent } : {}),
  }
  try {
    const res = await fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!res.ok) return { ok: false }
    const data = (await res.json()) as { ok?: boolean; leadId?: string }
    if (data.ok === true && typeof data.leadId === 'string' && data.leadId.trim()) {
      return { ok: true, leadId: data.leadId.trim() }
    }
    return { ok: false }
  } catch {
    return { ok: false }
  }
}
