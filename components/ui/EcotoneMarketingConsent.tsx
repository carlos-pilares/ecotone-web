'use client'

import Link from 'next/link'
import { useId } from 'react'

import {
  MARKETING_CONSENT_WORDING,
  marketingPermissionsFromSelection,
  selectionFromPermissions,
  type MarketingConsentSelection,
  type MarketingConsentVersion,
} from '@/lib/marketingConsent'

import { EcotoneCheckbox } from './EcotoneCheckbox'
import './ecotone-forms.css'

type EcotoneMarketingConsentProps = {
  value: MarketingConsentSelection | null
  onChange: (next: MarketingConsentSelection | null) => void
  version: MarketingConsentVersion
  disabled?: boolean
  className?: string
}

export function EcotoneMarketingConsent({
  value,
  onChange,
  version,
  disabled = false,
  className,
}: EcotoneMarketingConsentProps) {
  const wording = MARKETING_CONSENT_WORDING[version]
  const titleId = useId()
  const bodyId = useId()
  const permissions = marketingPermissionsFromSelection(value)
  const bothChecked = permissions.email && permissions.whatsapp

  const setPermissions = (email: boolean, whatsapp: boolean) => {
    onChange(selectionFromPermissions(email, whatsapp))
  }

  return (
    <div className={['ec-mkt-consent', className].filter(Boolean).join(' ')}>
      <p className="ec-mkt-consent__title" id={titleId}>
        {wording.title}
      </p>
      <p className="ec-mkt-consent__body" id={bodyId}>
        {wording.body}
      </p>
      <div
        className="ec-mkt-consent__options"
        role="group"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
      >
        <EcotoneCheckbox
          label={wording.options.email_whatsapp}
          checked={bothChecked}
          disabled={disabled}
          onClick={() => setPermissions(!bothChecked, !bothChecked)}
        />
        <EcotoneCheckbox
          label={wording.options.email}
          checked={permissions.email}
          disabled={disabled}
          onClick={() => setPermissions(!permissions.email, permissions.whatsapp)}
        />
        <EcotoneCheckbox
          label={wording.options.whatsapp}
          checked={permissions.whatsapp}
          disabled={disabled}
          onClick={() => setPermissions(permissions.email, !permissions.whatsapp)}
        />
      </div>
      <p className="ec-mkt-consent__support">
        Withdraw your consent at any time. See our{' '}
        <Link href="/privacy-policy">Privacy Policy</Link>. WhatsApp requires a valid number.
      </p>
    </div>
  )
}
