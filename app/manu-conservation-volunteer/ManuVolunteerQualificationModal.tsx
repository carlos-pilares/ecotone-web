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
import {
  classifyMcvValidationErrors,
  readMcvCampaignQueryParams,
  trackMcvFormFieldSelect,
  trackMcvFormStart,
  trackMcvFormValidationError,
  trackMcvLeadSuccess,
  trackMcvSubmitAttempt,
  trackMcvSubmitError,
} from '@/lib/trackMcvAnalytics'

import { useManuVolunteerCampaign } from './ManuVolunteerCampaignContext'
import {
  MCV_BASE_PRICE,
  MCV_DISCOUNT_PERCENT,
  MCV_DURATION,
  MCV_LANDING_PATH,
  MCV_OFFER_PRICE,
} from './mcv-campaign'
import { MCV_HERO_IMAGES } from './manu-volunteer-images'
import { MCV_QUALIFICATION_STORAGE_KEY } from './mcv-result-shell'
import { WonderResponsiveImage } from '../wonder-beyond-the-wonder/WonderResponsiveImage'

const TIMING_OPTIONS = [
  'September 2026',
  'October 2026',
  'November 2026',
  'December 2026',
  'Early 2027',
] as const

const GROUP_SIZE_OPTIONS = ['Just me', '2', '3–4', '5+'] as const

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

function resolveMcvLandingPageUrl(): string {
  if (typeof window === 'undefined') return MCV_LANDING_PATH
  try {
    return new URL(MCV_LANDING_PATH, window.location.origin).href
  } catch {
    return MCV_LANDING_PATH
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
    source: 'manu-conservation-volunteer-landing',
    pageUrl: resolveMcvLandingPageUrl(),
    utmSource: campaign.utm_source,
    utmMedium: campaign.utm_medium,
    utmCampaign: campaign.utm_campaign,
    utmTerm: campaign.utm_term,
    utmContent: campaign.utm_content,
    gclid: campaign.gclid,
    gbraid: campaign.gbraid,
    wbraid: campaign.wbraid,
    basePrice: MCV_BASE_PRICE,
    discountPercent: MCV_DISCOUNT_PERCENT,
    offerPrice: MCV_OFFER_PRICE,
    duration: MCV_DURATION,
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

function persistQualificationAndGo(
  router: ReturnType<typeof useRouter>,
  form: FormState,
  leadId: string,
  closeModal: (method: 'backdrop' | 'close_button' | 'escape') => void,
) {
  try {
    sessionStorage.setItem(
      MCV_QUALIFICATION_STORAGE_KEY,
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
  router.push('/manu-conservation-volunteer/result')
}

export function ManuVolunteerQualificationModal() {
  const { isModalOpen, closeModal, openedFrom, markFormStarted } = useManuVolunteerCampaign()
  if (!isModalOpen) return null
  return (
    <ManuVolunteerQualificationModalInner
      closeModal={closeModal}
      openedFrom={openedFrom}
      markFormStarted={markFormStarted}
    />
  )
}

function ManuVolunteerQualificationModalInner({
  closeModal,
  openedFrom,
  markFormStarted,
}: {
  closeModal: (method: 'backdrop' | 'close_button' | 'escape') => void
  openedFrom: ReturnType<typeof useManuVolunteerCampaign>['openedFrom']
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
    trackMcvFormStart({ opened_from: openedFrom })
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
      const classified = classifyMcvValidationErrors(nextErrors)
      if (classified) {
        trackMcvFormValidationError(classified)
      }
      return
    }

    const privacyNoticeShownAt = privacyNoticeShownAtRef.current ?? new Date().toISOString()

    trackMcvSubmitAttempt({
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
        trackMcvSubmitError({ error_type: 'api_error' })
        return
      }
      trackMcvLeadSuccess({
        travel_timing: form.travelTiming,
        group_size: form.groupSize,
        opened_from: openedFrom,
      })
      persistQualificationAndGo(router, form, result.leadId, closeModal)
    } catch {
      setSubmitError(SAVE_ERROR_MESSAGE)
      trackMcvSubmitError({ error_type: 'network_error' })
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
              <p className="mcv-modal-promo-eyebrow">Join the Manu Field Crew</p>
            </div>
          </aside>

          <div className="mcv-modal-form-panel">
            <div className="mcv-modal-form-inner">
              <h2 id={titleId} className="mcv-modal-title">
                Find your field place
              </h2>
              <p className="mcv-modal-subtitle">
                Tell us a little about you and when you&apos;d like to join.
              </p>

              <div className="mcv-modal-offer" aria-label="2026 field offer">
                <div className="mcv-modal-offer-row">
                  <span className="mcv-modal-offer-upto">Up to</span>
                  <span className="mcv-modal-offer-pct">30%</span>
                  <span className="mcv-modal-offer-off">Off</span>
                </div>
                <p className="mcv-modal-offer-detail">Selected 2026 Conservation Volunteer places.</p>
                <p className="mcv-modal-offer-foot">Your offer is revealed after you submit.</p>
              </div>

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
                  label="WhatsApp / phone"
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
                      trackMcvFormFieldSelect({
                        field_name: 'travel_timing',
                        field_value: e.target.value,
                      })
                    }}
                    aria-invalid={Boolean(errors.travelTiming)}
                    disabled={isSubmitting}
                    required
                  >
                    <option value="">Select…</option>
                    {TIMING_OPTIONS.map((option) => (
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
                      trackMcvFormFieldSelect({
                        field_name: 'group_size',
                        field_value: e.target.value,
                      })
                    }}
                    aria-invalid={Boolean(errors.groupSize)}
                    disabled={isSubmitting}
                    required
                  >
                    <option value="">Select…</option>
                    {GROUP_SIZE_OPTIONS.map((option) => (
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
                  {isSubmitting ? 'Sending…' : 'See what I qualify for'}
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
