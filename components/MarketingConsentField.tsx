'use client'

import { useEffect, useId, useRef, type KeyboardEvent } from 'react'

import {
  MARKETING_CONSENT_OPTIONS,
  MARKETING_CONSENT_VERSION,
  MARKETING_CONSENT_WORDING,
  selectionRequiresWhatsapp,
  type MarketingConsentSelection,
} from '@/lib/marketingConsent'

import './marketing-consent.css'

const WHATSAPP_UNAVAILABLE_HINT = 'WhatsApp options need a valid phone number.'

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden focusable="false">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M22 7l-10 7L2 7" />
    </svg>
  )
}

function WhatsappIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
      />
    </svg>
  )
}

function OptionIcon({ option }: { option: MarketingConsentSelection }) {
  if (option === 'email') return <MailIcon />
  if (option === 'whatsapp') return <WhatsappIcon />
  return (
    <span className="mkt-consent-icon-pair">
      <MailIcon />
      <WhatsappIcon />
    </span>
  )
}

type Props = {
  value: MarketingConsentSelection | null
  onChange: (next: MarketingConsentSelection | null) => void
  /** False when the enquiry has no valid phone number: WhatsApp options cannot be chosen. */
  whatsappAvailable: boolean
  /** `dark` for the campaign modals (Wonder Beyond the Wonder, Manu programmes). */
  theme?: 'light' | 'dark'
  disabled?: boolean
  className?: string
}

/**
 * Optional promotional marketing opt-in. Single choice, nothing preselected; activating the
 * selected row again clears it. Arrow keys move focus only, so consent always needs an explicit
 * Space / Enter / click.
 */
export function MarketingConsentField({ value, onChange, whatsappAvailable, theme = 'light', disabled = false, className }: Props) {
  const wording = MARKETING_CONSENT_WORDING[MARKETING_CONSENT_VERSION]
  const titleId = useId()
  const descriptionId = useId()
  const hintId = useId()
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([])

  useEffect(() => {
    if (!whatsappAvailable && selectionRequiresWhatsapp(value)) onChange(null)
  }, [whatsappAvailable, value, onChange])

  const isUnavailable = (option: MarketingConsentSelection) => disabled || (!whatsappAvailable && selectionRequiresWhatsapp(option))
  const enabledOptions = MARKETING_CONSENT_OPTIONS.filter((option) => !isUnavailable(option))
  const tabStop = value && !isUnavailable(value) ? value : enabledOptions[0]

  const toggle = (option: MarketingConsentSelection) => {
    if (isUnavailable(option)) return
    onChange(value === option ? null : option)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, option: MarketingConsentSelection) => {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End']
    if (!keys.includes(event.key) || enabledOptions.length === 0) return
    event.preventDefault()
    const current = enabledOptions.indexOf(option)
    let next = current
    if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = enabledOptions.length - 1
    else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (current + 1) % enabledOptions.length
    else next = (current - 1 + enabledOptions.length) % enabledOptions.length
    const target = enabledOptions[next]
    if (target) rowRefs.current[MARKETING_CONSENT_OPTIONS.indexOf(target)]?.focus()
  }

  return (
    <div className={['mkt-consent', `mkt-consent--${theme}`, className].filter(Boolean).join(' ')}>
      <div className="mkt-consent-title" id={titleId}>
        {wording.title}
      </div>
      <div className="mkt-consent-body">{wording.body}</div>
      <div
        className="mkt-consent-options"
        role="radiogroup"
        aria-labelledby={titleId}
        aria-describedby={[descriptionId, !whatsappAvailable ? hintId : null].filter(Boolean).join(' ')}
      >
        {MARKETING_CONSENT_OPTIONS.map((option, index) => {
          const selected = value === option
          const unavailable = isUnavailable(option)
          return (
            <button
              key={option}
              ref={(el) => {
                rowRefs.current[index] = el
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-disabled={unavailable || undefined}
              tabIndex={option === tabStop ? 0 : -1}
              className={'mkt-consent-row' + (selected ? ' is-selected' : '') + (unavailable ? ' is-unavailable' : '')}
              onClick={() => toggle(option)}
              onKeyDown={(event) => onKeyDown(event, option)}
            >
              <span className="mkt-consent-icon">
                <OptionIcon option={option} />
              </span>
              <span className="mkt-consent-label">{wording.options[option]}</span>
              <span className="mkt-consent-indicator" aria-hidden />
            </button>
          )
        })}
      </div>
      <div className="mkt-consent-support" id={descriptionId}>
        {wording.supportingText}
      </div>
      {!whatsappAvailable ? (
        <div className="mkt-consent-hint" id={hintId}>
          {WHATSAPP_UNAVAILABLE_HINT}
        </div>
      ) : null}
    </div>
  )
}
