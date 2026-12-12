'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'

import {
  PhoneInput,
  PHONE_INPUT_CLASS_PRESETS,
} from '@/components/phone/PhoneInput'
import { EnquiryPrivacyNotice } from '@/components/EnquiryPrivacyNotice'
import { MarketingConsentField } from '@/components/MarketingConsentField'
import type { ManuConservationVolunteerEnquiryPayload } from '@/lib/enquiryPayload'
import { buildMarketingConsentInput, type MarketingConsentSelection } from '@/lib/marketingConsent'
import {
  suggestCountryFromBrowser,
  validateAndBuildPhonePayload,
  validatePhone,
} from '@/lib/phone'
import { PRIVACY_NOTICE_VERSION } from '@/lib/privacyNotice'
import { submitEnquiry } from '@/lib/submitEnquiry'
import { readMcvCampaignQueryParams } from '@/lib/trackMcvAnalytics'
import {
  trackMfc2027FormFieldSelect,
  trackMfc2027FormStart,
  trackMfc2027FormValidationError,
  trackMfc2027LeadSuccess,
  trackMfc2027SubmitAttempt,
  trackMfc2027SubmitError,
} from '@/lib/trackMfc2027Analytics'

import { WonderResponsiveImage } from '../wonder-beyond-the-wonder/WonderResponsiveImage'
import { MCV_HERO_IMAGES } from '../manu-conservation-volunteer/manu-volunteer-images'

import { useMfc2027Campaign } from './Mfc2027CampaignContext'
import {
  MFC2027_BASE_PRICE,
  MFC2027_CTA_GET_FULL_PROGRAMME,
  MFC2027_DURATION,
  MFC2027_GROUP_SIZE_OPTIONS,
  MFC2027_LANDING_PATH,
  MFC2027_RESULT_PATH,
  MFC2027_SESSION_KEY,
  MFC2027_SOURCE,
  MFC2027_TIMING_OPTIONS,
} from './mfc2027-campaign'

type FormState = {
  fullName: string
  email: string
  countryId: string
  customCode: string
  phone: string
  travelTiming: string
  groupSize: string
}

type FieldErrors = Partial<Record<keyof FormState, string>>

function createEmptyForm(): FormState {
  return {
    fullName: '',
    email: '',
    countryId: suggestCountryFromBrowser() ?? '',
    customCode: '',
    phone: '',
    travelTiming: '',
    groupSize: '',
  }
}

const SAVE_ERROR_MESSAGE =
  'We couldn’t save your details. Please try again in a moment.'

function resolveLandingPageUrl(): string {
  if (typeof window === 'undefined') return MFC2027_LANDING_PATH
  try {
    return new URL(MFC2027_LANDING_PATH, window.location.origin).href
  } catch {
    return MFC2027_LANDING_PATH
  }
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function buildLeadPayload(
  form: FormState,
  privacyNoticeShownAt: string,
): ManuConservationVolunteerEnquiryPayload {
  const phoneResult = validateAndBuildPhonePayload({
    countryId: form.countryId,
    customCode: form.customCode,
    phone: form.phone,
  })
  if (!phoneResult.ok) {
    throw new Error('Invalid phone payload')
  }
  const { phoneCountryCode, phone, fullPhone } = phoneResult.fields
  const campaign = readMcvCampaignQueryParams()
  return {
    kind: 'manu_conservation_volunteer',
    flowType: 'manu_conservation_volunteer',
    flowLabel: 'Manu Conservation Volunteer',
    fullName: form.fullName.trim(),
    email: form.email.trim(),
    phoneCountryCode,
    phone,
    fullPhone,
    travelTiming: form.travelTiming,
    groupSize: form.groupSize,
    contactChannel: 'form',
    source: MFC2027_SOURCE,
    pageUrl: resolveLandingPageUrl(),
    utmSource: campaign.utm_source,
    utmMedium: campaign.utm_medium,
    utmCampaign: campaign.utm_campaign,
    utmTerm: campaign.utm_term,
    utmContent: campaign.utm_content,
    gclid: campaign.gclid,
    gbraid: campaign.gbraid,
    wbraid: campaign.wbraid,
    basePrice: MFC2027_BASE_PRICE,
    // Shared enquiry schema still requires these numbers; no active discount on this campaign.
    discountPercent: 0,
    offerPrice: MFC2027_BASE_PRICE,
    duration: MFC2027_DURATION,
    privacyNoticeVersion: PRIVACY_NOTICE_VERSION,
    privacyNoticeShownAt,
  }
}

function validateForm(form: FormState): FieldErrors {
  const errors: FieldErrors = {}
  if (!form.fullName.trim()) errors.fullName = 'Required'
  if (!form.email.trim()) errors.email = 'Required'
  else if (!isValidEmail(form.email.trim())) errors.email = 'Enter a valid email'
  if (!form.travelTiming) errors.travelTiming = 'Required'
  if (!form.groupSize) errors.groupSize = 'Required'
  const phoneError = validatePhone({
    countryId: form.countryId,
    customCode: form.customCode,
    phone: form.phone,
  })
  if (phoneError) errors.phone = phoneError
  return errors
}

function hasValidPhone(form: FormState): boolean {
  const result = validateAndBuildPhonePayload({ countryId: form.countryId, customCode: form.customCode, phone: form.phone })
  return result.ok && Boolean(result.fields.phone)
}

function RequiredMark() {
  return (
    <span className="mcv-field-required" aria-hidden="true">
      *
    </span>
  )
}

function persistSessionAndGo(
  router: ReturnType<typeof useRouter>,
  form: FormState,
  leadId: string,
  closeModal: (method: 'backdrop' | 'close_button' | 'escape') => void,
) {
  try {
    sessionStorage.setItem(
      MFC2027_SESSION_KEY,
      JSON.stringify({
        leadId,
        travelTiming: form.travelTiming,
        groupSize: form.groupSize,
      }),
    )
  } catch {
    // Ignore quota / private mode — redirect still works.
  }
  closeModal('close_button')
  router.push(MFC2027_RESULT_PATH)
}

export function Mfc2027LeadModal() {
  const { isModalOpen, closeModal, openedFrom, markFormStarted } = useMfc2027Campaign()
  if (!isModalOpen) return null
  return (
    <Mfc2027LeadModalInner
      closeModal={closeModal}
      openedFrom={openedFrom}
      markFormStarted={markFormStarted}
    />
  )
}

function Mfc2027LeadModalInner({
  closeModal,
  openedFrom,
  markFormStarted,
}: {
  closeModal: (method: 'backdrop' | 'close_button' | 'escape') => void
  openedFrom: ReturnType<typeof useMfc2027Campaign>['openedFrom']
  markFormStarted: () => void
}) {
  const router = useRouter()
  const titleId = useId()
  const phoneLabelId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const privacyNoticeShownAtRef = useRef<string | null>(null)
  const [form, setForm] = useState<FormState>(() => createEmptyForm())
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [marketingSelection, setMarketingSelection] = useState<MarketingConsentSelection | null>(null)
  const formStartTrackedRef = useRef(false)

  useEffect(() => {
    formStartTrackedRef.current = false
  }, [])

  const noteFormStart = () => {
    if (formStartTrackedRef.current) return
    formStartTrackedRef.current = true
    markFormStarted()
    trackMfc2027FormStart({ opened_from: openedFrom })
  }


  useEffect(() => {
    const t = window.setTimeout(() => closeRef.current?.focus(), 0)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return
      const focusable = dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }

    dialog.addEventListener('keydown', onKeyDown)
    return () => dialog.removeEventListener('keydown', onKeyDown)
  }, [])

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    noteFormStart()
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
    if (submitError) setSubmitError('')
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = validateForm(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      trackMfc2027FormValidationError({
        missing_required: Object.keys(nextErrors).filter((k) => k !== 'phone'),
        invalid_email: Boolean(nextErrors.email && nextErrors.email !== 'Required'),
        invalid_phone: Boolean(nextErrors.phone),
      })
      return
    }

    const privacyNoticeShownAt = privacyNoticeShownAtRef.current ?? new Date().toISOString()

    trackMfc2027SubmitAttempt({
      travel_timing: form.travelTiming,
      group_size: form.groupSize,
      opened_from: openedFrom,
    })

    setIsSubmitting(true)
    setSubmitError('')
    try {
      const result = await submitEnquiry(buildLeadPayload(form, privacyNoticeShownAt), {
        marketingConsent: buildMarketingConsentInput(marketingSelection),
      })
      if (!result.ok) {
        setSubmitError(SAVE_ERROR_MESSAGE)
        trackMfc2027SubmitError({ error_type: 'api_error' })
        return
      }
      trackMfc2027LeadSuccess({
        travel_timing: form.travelTiming,
        group_size: form.groupSize,
        opened_from: openedFrom,
      })
      persistSessionAndGo(router, form, result.leadId, closeModal)
    } catch {
      setSubmitError(SAVE_ERROR_MESSAGE)
      trackMfc2027SubmitError({ error_type: 'network_error' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="mcv-modal-root"
      role="presentation"
      onMouseDown={() => closeModal('backdrop')}
    >
      <div
        ref={dialogRef}
        className="mcv-modal mcv-modal--split"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          className="mcv-modal-close"
          aria-label="Close"
          onClick={() => closeModal('close_button')}
        >
          ×
        </button>

        <div className="mcv-modal-layout">
          <aside className="mcv-modal-promo" aria-label="Manu Field Crew">
            <div className="mcv-modal-promo-media" aria-hidden>
              <WonderResponsiveImage
                manifest={MCV_HERO_IMAGES}
                className="mcv-modal-promo-img"
                pictureClassName="mcv-modal-promo-picture"
                sizes="(min-width: 900px) 40vw, 100vw"
              />
              <div className="mcv-modal-promo-scrim" />
            </div>
            <div className="mcv-modal-promo-copy">
              <p className="mcv-modal-promo-eyebrow">Manu Field Crew 2027</p>
            </div>
          </aside>

          <div className="mcv-modal-form-panel">
            <div className="mcv-modal-form-inner">
              <p className="mfc2027-modal-context" aria-label="Manu Field Crew 2027">
                <span className="mfc2027-modal-context__eyebrow">Manu Field Crew 2027</span>
              </p>
              <h2 id={titleId} className="mcv-modal-title">
                Your Amazon adventure starts here.
              </h2>
              <p className="mcv-modal-subtitle">
                Tell us a little about your plans and get access to the full programme.
              </p>

              <form className="mcv-modal-form" onSubmit={onSubmit} noValidate>
                <div className="mcv-form-grid">
                  <label className="mcv-field">
                    <span className="mcv-field-label">
                      Full name <RequiredMark />
                    </span>
                    <input
                      className="mcv-field-input"
                      type="text"
                      name="fullName"
                      autoComplete="name"
                      placeholder="Your full name"
                      value={form.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      aria-invalid={Boolean(errors.fullName)}
                      disabled={isSubmitting}
                      required
                    />
                    {errors.fullName ? (
                      <span className="mcv-field-error" role="alert">
                        {errors.fullName}
                      </span>
                    ) : null}
                  </label>

                  <label className="mcv-field">
                    <span className="mcv-field-label">
                      Email <RequiredMark />
                    </span>
                    <input
                      className="mcv-field-input"
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="you@email.com"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      disabled={isSubmitting}
                      required
                    />
                    {errors.email ? (
                      <span className="mcv-field-error" role="alert">
                        {errors.email}
                      </span>
                    ) : null}
                  </label>

                  <PhoneInput
                    label="WhatsApp / Phone (optional)"
                    labelId={phoneLabelId}
                    value={{
                      countryId: form.countryId,
                      customCode: form.customCode,
                      phone: form.phone,
                    }}
                    onChange={(next) => {
                      noteFormStart()
                      setForm((prev) => ({
                        ...prev,
                        countryId: next.countryId,
                        customCode: next.customCode,
                        phone: next.phone,
                      }))
                      setErrors((prev) => {
                        if (!prev.phone && !prev.countryId && !prev.customCode) return prev
                        const cleared = { ...prev }
                        delete cleared.phone
                        delete cleared.countryId
                        delete cleared.customCode
                        return cleared
                      })
                      if (submitError) setSubmitError('')
                    }}
                    error={errors.phone}
                    disabled={isSubmitting}
                    classNames={PHONE_INPUT_CLASS_PRESETS.mcv}
                  />

                  <label className="mcv-field">
                    <span className="mcv-field-label">
                      When would you like to join? <RequiredMark />
                    </span>
                    <select
                      className="mcv-field-input"
                      name="travelTiming"
                      value={form.travelTiming}
                      onChange={(e) => {
                        updateField('travelTiming', e.target.value)
                        trackMfc2027FormFieldSelect({
                          field_name: 'travel_timing',
                          field_value: e.target.value,
                        })
                      }}
                      aria-invalid={Boolean(errors.travelTiming)}
                      disabled={isSubmitting}
                      required
                    >
                      <option value="">Select…</option>
                      {MFC2027_TIMING_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.travelTiming ? (
                      <span className="mcv-field-error" role="alert">
                        {errors.travelTiming}
                      </span>
                    ) : null}
                  </label>

                  <label className="mcv-field">
                    <span className="mcv-field-label">
                      How many people would join? <RequiredMark />
                    </span>
                    <select
                      className="mcv-field-input"
                      name="groupSize"
                      value={form.groupSize}
                      onChange={(e) => {
                        updateField('groupSize', e.target.value)
                        trackMfc2027FormFieldSelect({
                          field_name: 'group_size',
                          field_value: e.target.value,
                        })
                      }}
                      aria-invalid={Boolean(errors.groupSize)}
                      disabled={isSubmitting}
                      required
                    >
                      <option value="">Select…</option>
                      {MFC2027_GROUP_SIZE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.groupSize ? (
                      <span className="mcv-field-error" role="alert">
                        {errors.groupSize}
                      </span>
                    ) : null}
                  </label>
                </div>

                <MarketingConsentField

                  value={marketingSelection}

                  onChange={setMarketingSelection}

                  whatsappAvailable={hasValidPhone(form)}

                  theme="dark"

                  disabled={isSubmitting}

                />


                {submitError ? (
                  <p className="mcv-modal-submit-error" role="alert">
                    {submitError}
                  </p>
                ) : null}

                <div className="mcv-modal-actions mcv-modal-actions--single">
                  <button type="submit" className="mcv-cta mcv-cta--prominent" disabled={isSubmitting}>
                    {isSubmitting ? 'Sending…' : MFC2027_CTA_GET_FULL_PROGRAMME}
                  </button>
                </div>
                <div className="mcv-modal-form-footer">
                  <EnquiryPrivacyNotice
                    className="mcv-modal-privacy-notice"
                    linkClassName="mcv-modal-privacy-link"
                    shownAtRef={privacyNoticeShownAtRef}
                  />
                  <p className="mcv-modal-note">No commitment required.</p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
