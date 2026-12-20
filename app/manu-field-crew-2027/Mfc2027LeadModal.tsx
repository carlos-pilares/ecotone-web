'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'

import {
  PhoneInput,
  PHONE_INPUT_CLASS_PRESETS,
} from '@/components/phone/PhoneInput'
import {
  EcotoneButton,
  EcotoneExperienceContext,
  EcotoneIconButton,
  EcotoneMarketingConsent,
  EcotoneSelectField,
  EcotoneTextField,
} from '@/components/ui'
import type { ManuConservationVolunteerEnquiryPayload } from '@/lib/enquiryPayload'
import {
  buildMarketingConsentInput,
  MFC2027_MARKETING_CONSENT_VERSION,
  selectionRequiresWhatsapp,
  type MarketingConsentSelection,
} from '@/lib/marketingConsent'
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

import '@/components/ui/ecotone-forms.css'

import { useMfc2027Campaign } from './Mfc2027CampaignContext'
import {
  getMfc2027FirstName,
  MFC2027_BASE_PRICE,
  MFC2027_CAMPAIGN_NAME,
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
const PHONE_REQUIRED_FOR_WHATSAPP = 'Add a valid number or deselect WhatsApp marketing.'
const PHONE_INVALID_MESSAGE = 'Enter a valid international phone number.'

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

function validateForm(
  form: FormState,
  marketingSelection: MarketingConsentSelection | null,
): FieldErrors {
  const errors: FieldErrors = {}
  if (!form.fullName.trim()) errors.fullName = 'Enter a valid value.'
  if (!form.email.trim() || !isValidEmail(form.email.trim())) errors.email = 'Enter a valid value.'
  if (!form.travelTiming) errors.travelTiming = 'Select an option.'
  if (!form.groupSize) errors.groupSize = 'Select an option.'
  const phoneError = validatePhone({
    countryId: form.countryId,
    customCode: form.customCode,
    phone: form.phone,
  })
  if (phoneError) errors.phone = PHONE_INVALID_MESSAGE
  else if (selectionRequiresWhatsapp(marketingSelection) && !hasValidPhone(form)) {
    errors.phone = PHONE_REQUIRED_FOR_WHATSAPP
  }
  return errors
}

function hasValidPhone(form: FormState): boolean {
  const result = validateAndBuildPhonePayload({ countryId: form.countryId, customCode: form.customCode, phone: form.phone })
  return result.ok && Boolean(result.fields.phone)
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
        firstName: getMfc2027FirstName(form.fullName),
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
  const formRef = useRef(form)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [marketingSelection, setMarketingSelection] = useState<MarketingConsentSelection | null>(null)
  const formStartTrackedRef = useRef(false)

  useEffect(() => {
    formRef.current = form
  }, [form])

  useEffect(() => {
    formStartTrackedRef.current = false
    privacyNoticeShownAtRef.current ??= new Date().toISOString()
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

  const validatePhoneField = (
    nextForm: FormState = formRef.current,
    nextSelection: MarketingConsentSelection | null = marketingSelection,
  ) => {
    const phoneError = validatePhone({
      countryId: nextForm.countryId,
      customCode: nextForm.customCode,
      phone: nextForm.phone,
    })
    const nextPhoneError = phoneError
      ? PHONE_INVALID_MESSAGE
      : selectionRequiresWhatsapp(nextSelection) && !hasValidPhone(nextForm)
        ? PHONE_REQUIRED_FOR_WHATSAPP
        : null
    setErrors((prev) => {
      if (!nextPhoneError) {
        if (!prev.phone) return prev
        const next = { ...prev }
        delete next.phone
        return next
      }
      if (prev.phone === nextPhoneError) return prev
      return { ...prev, phone: nextPhoneError }
    })
  }

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    noteFormStart()
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      formRef.current = next
      return next
    })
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

    const nextErrors = validateForm(form, marketingSelection)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      trackMfc2027FormValidationError({
        missing_required: Object.keys(nextErrors).filter((k) => k !== 'phone'),
        invalid_email: Boolean(form.email.trim() && nextErrors.email),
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
        marketingConsent: buildMarketingConsentInput(
          marketingSelection,
          MFC2027_MARKETING_CONSENT_VERSION,
        ),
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
      className="mfc2027-modal-root"
      role="presentation"
      onMouseDown={() => closeModal('backdrop')}
    >
      <div
        ref={dialogRef}
        className="mfc2027-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="mfc2027-modal-header">
          <h2 id={titleId} className="mfc2027-modal-title">
            Get the full programme
          </h2>
          <EcotoneIconButton
            ref={closeRef}
            className="mfc2027-modal-close"
            aria-label="Close"
            onClick={() => closeModal('close_button')}
          />
        </div>
        <p className="mfc2027-modal-subtitle">
          Tell us about your plans and explore the complete programme.
        </p>

        <form className="mfc2027-modal-form" onSubmit={onSubmit} noValidate>
          <div className="mfc2027-modal-scroll">
            <EcotoneExperienceContext
              title={MFC2027_CAMPAIGN_NAME}
              meta={`${MFC2027_DURATION} · USD 2,600 per person`}
            />

            <div className="mfc2027-form-grid">
              <EcotoneTextField
                id="mfc2027-full-name"
                label="Full name"
                type="text"
                name="fullName"
                autoComplete="name"
                placeholder="Your full name"
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                error={errors.fullName}
                disabled={isSubmitting}
                required
              />

              <EcotoneTextField
                id="mfc2027-email"
                label="Email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@email.com"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                error={errors.email}
                disabled={isSubmitting}
                required
              />

              <PhoneInput
                label="WhatsApp / phone (optional)"
                labelId={phoneLabelId}
                value={{
                  countryId: form.countryId,
                  customCode: form.customCode,
                  phone: form.phone,
                }}
                onChange={(next) => {
                  noteFormStart()
                  const nextForm = {
                    ...formRef.current,
                    countryId: next.countryId,
                    customCode: next.customCode,
                    phone: next.phone,
                  }
                  setForm(nextForm)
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
                onBlur={() => validatePhoneField()}
                error={errors.phone}
                disabled={isSubmitting}
                classNames={PHONE_INPUT_CLASS_PRESETS.ecotone}
              />

              <EcotoneSelectField
                id="mfc2027-travel-timing"
                label="Preferred travel period"
                name="travelTiming"
                placeholder="Select period"
                value={form.travelTiming}
                onChange={(e) => {
                  updateField('travelTiming', e.target.value)
                  trackMfc2027FormFieldSelect({
                    field_name: 'travel_timing',
                    field_value: e.target.value,
                  })
                }}
                error={errors.travelTiming}
                disabled={isSubmitting}
                required
              >
                {MFC2027_TIMING_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </EcotoneSelectField>

              <EcotoneSelectField
                id="mfc2027-group-size"
                label="Travellers"
                name="groupSize"
                placeholder="Select number"
                value={form.groupSize}
                onChange={(e) => {
                  updateField('groupSize', e.target.value)
                  trackMfc2027FormFieldSelect({
                    field_name: 'group_size',
                    field_value: e.target.value,
                  })
                }}
                error={errors.groupSize}
                disabled={isSubmitting}
                required
              >
                {MFC2027_GROUP_SIZE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </EcotoneSelectField>
            </div>

            <EcotoneMarketingConsent
              value={marketingSelection}
              version={MFC2027_MARKETING_CONSENT_VERSION}
              disabled={isSubmitting}
              onChange={(next) => {
                setMarketingSelection(next)
                validatePhoneField(formRef.current, next)
              }}
            />

            {submitError ? (
              <p className="mfc2027-modal-submit-error" role="alert">
                {submitError}
              </p>
            ) : null}

            <div className="mfc2027-modal-footer">
              <EcotoneButton type="submit" className="ec-btn--block" disabled={isSubmitting}>
                {isSubmitting ? 'Sending your enquiry…' : MFC2027_CTA_GET_FULL_PROGRAMME}
              </EcotoneButton>
              <p className="mfc2027-modal-privacy-notice">
                We’ll use your details to respond to your enquiry. See our{' '}
                <Link href="/privacy-policy" className="mfc2027-modal-privacy-link">
                  Privacy Policy
                </Link>
                .
              </p>
              <p className="mfc2027-modal-note">No commitment to book.</p>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
