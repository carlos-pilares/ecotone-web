'use client'

import { useState } from 'react'

import { DsDialog } from '@/components/ds/DsDialog'
import { InternationalPhoneField } from '@/components/ds/InternationalPhoneField'
import { EcotoneButton } from '@/components/ui/EcotoneButton'
import { EcotoneExperienceContext } from '@/components/ui/EcotoneExperienceContext'
import { EcotoneMarketingConsent } from '@/components/ui/EcotoneMarketingConsent'
import { EcotoneSelectField } from '@/components/ui/EcotoneSelectField'
import { EcotoneTextField } from '@/components/ui/EcotoneTextField'
import { MARKETING_CONSENT_VERSION, type MarketingConsentSelection } from '@/lib/marketingConsent'
import type { PhoneFormValue } from '@/lib/phone/normalize'

import './ds.css'

export type LeadCaptureContext = 'experience' | 'personalised' | 'conservation' | 'campaign'

const COPY: Record<
  LeadCaptureContext,
  { title: string; lede: string; submit: string; contextTitle?: string; contextMeta?: string }
> = {
  experience: {
    title: 'Request availability',
    lede: 'Tell us a little about your travel plans.',
    submit: 'Request availability',
    contextTitle: 'Soqtapata Pristine Immersion',
    contextMeta: '3 days · 2 nights · From USD 986 per person',
  },
  personalised: {
    title: 'Plan your journey',
    lede: 'A few details help us suggest the right experience.',
    submit: 'Plan my journey',
  },
  conservation: {
    title: 'Get the full programme',
    lede: 'Explore the itinerary, research projects and available dates.',
    submit: 'Get the full programme',
    contextTitle: 'Conservation Season · Manu Learning Centre',
    contextMeta: '4 weeks · USD 2,600 per person',
  },
  campaign: {
    title: 'Get the full programme',
    lede: 'Tell us about your plans and explore the complete programme.',
    submit: 'Get the full programme',
    contextTitle: 'Manu Field Crew 2027',
    contextMeta: '4 weeks · USD 2,600 per person',
  },
}

const EMPTY_PHONE: PhoneFormValue = { countryId: '', customCode: '', phone: '' }

export function LeadCapture({
  context = 'experience',
  open = true,
  contained = false,
  onClose,
}: {
  context?: LeadCaptureContext
  open?: boolean
  contained?: boolean
  onClose?: () => void
}) {
  const copy = COPY[context]
  const [phone, setPhone] = useState<PhoneFormValue>(EMPTY_PHONE)
  const [consent, setConsent] = useState<MarketingConsentSelection | null>(null)
  const [period, setPeriod] = useState('')
  const [travellers, setTravellers] = useState('')
  const [duration, setDuration] = useState('')
  const [travellerType, setTravellerType] = useState('')

  return (
    <DsDialog
      open={open}
      onClose={onClose ?? (() => undefined)}
      title={copy.title}
      contained={contained}
      size="lead"
    >
      <p className="ds-lead__lede">{copy.lede}</p>
      <form
        className="ds-lead__form"
        onSubmit={(event) => {
          event.preventDefault()
        }}
      >
        {copy.contextTitle && copy.contextMeta ? (
          <EcotoneExperienceContext title={copy.contextTitle} meta={copy.contextMeta} />
        ) : null}
        {context === 'personalised' ? (
          <EcotoneSelectField
            id={`ds-lead-type-${context}`}
            label="Traveller type *"
            value={travellerType}
            onChange={(event) => setTravellerType(event.target.value)}
          >
            <option value="family">Family</option>
            <option value="couple">Couple</option>
            <option value="solo">Solo</option>
          </EcotoneSelectField>
        ) : null}
        {context === 'conservation' ? (
          <EcotoneSelectField
            id={`ds-lead-duration-${context}`}
            label="Duration *"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
          >
            <option value="4">4 weeks · USD 2,600</option>
          </EcotoneSelectField>
        ) : null}
        <div className="ds-lead__row">
          <EcotoneTextField id={`ds-lead-name-${context}`} label="Full name *" placeholder="Your full name" />
          <EcotoneTextField id={`ds-lead-email-${context}`} label="Email *" placeholder="you@email.com" type="email" />
        </div>
        <InternationalPhoneField value={phone} onChange={setPhone} />
        <div className="ds-lead__row">
          <EcotoneSelectField
            id={`ds-lead-period-${context}`}
            label="Preferred travel period *"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
          >
            <option value="jul-2027">July 2027</option>
          </EcotoneSelectField>
          <EcotoneSelectField
            id={`ds-lead-travellers-${context}`}
            label="Travellers *"
            value={travellers}
            onChange={(event) => setTravellers(event.target.value)}
          >
            <option value="2">2 travellers</option>
          </EcotoneSelectField>
        </div>
        <EcotoneMarketingConsent value={consent} onChange={setConsent} version={MARKETING_CONSENT_VERSION} />
        <EcotoneButton type="submit" className="ec-btn--block">
          {copy.submit}
        </EcotoneButton>
        <p className="ds-lead__note">We’ll use your details to respond to your enquiry. See our Privacy Policy.</p>
        <p className="ds-lead__note">No commitment to book.</p>
      </form>
    </DsDialog>
  )
}
