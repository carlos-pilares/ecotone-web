'use client'

import { useEffect, useId, useRef, useState } from 'react'

import {
  COUNTRY_DIAL_OPTIONS,
  OTHER_COUNTRY_ID,
  getCountryDialOption,
  sanitizePhoneInput,
  type PhoneFormValue,
} from '@/lib/phone'

export type PhoneInputClassNames = {
  field?: string
  fieldSpan?: string
  label?: string
  group?: string
  groupCustom?: string
  code?: string
  codeTrigger?: string
  codeTriggerLabel?: string
  codeChevron?: string
  codeList?: string
  codeOption?: string
  codeOptionActive?: string
  customWrap?: string
  /** Classes applied to the national number <input>. */
  numberInput?: string
  /** Optional wrapper label around the national number input (WBTW). */
  numberWrap?: string
  /** Classes applied to the custom dial-code <input>. */
  customInput?: string
  srOnly?: string
  error?: string
}

type ResolvedClassNames = Required<PhoneInputClassNames>

const DEFAULT_CLASS_NAMES: ResolvedClassNames = {
  field: 'phone-field',
  fieldSpan: 'phone-field--span',
  label: 'phone-field-label',
  group: 'phone-group',
  groupCustom: 'phone-group--custom',
  code: 'phone-code',
  codeTrigger: 'phone-code-trigger',
  codeTriggerLabel: 'phone-code-trigger-label',
  codeChevron: 'phone-code-chevron',
  codeList: 'phone-code-list',
  codeOption: 'phone-code-option',
  codeOptionActive: 'phone-code-option--active',
  customWrap: 'phone-custom',
  numberInput: 'phone-number',
  numberWrap: '',
  customInput: 'phone-input',
  srOnly: 'phone-sr-only',
  error: 'phone-field-error',
}

/** Campaign presets that map onto existing mcv- / wbtw- CSS. */
export const PHONE_INPUT_CLASS_PRESETS = {
  mcv: {
    field: 'mcv-field',
    fieldSpan: 'mcv-field--span',
    label: 'mcv-field-label',
    group: 'mcv-phone-group',
    groupCustom: 'mcv-phone-group--custom',
    code: 'mcv-phone-code',
    codeTrigger: 'mcv-phone-code-trigger',
    codeTriggerLabel: 'mcv-phone-code-trigger-label',
    codeChevron: 'mcv-phone-code-chevron',
    codeList: 'mcv-phone-code-list',
    codeOption: 'mcv-phone-code-option',
    codeOptionActive: 'mcv-phone-code-option--active',
    customWrap: 'mcv-phone-custom',
    numberInput: 'mcv-field-input mcv-phone-number',
    numberWrap: '',
    customInput: 'mcv-field-input',
    srOnly: 'mcv-sr-only',
    error: 'mcv-field-error',
  },
  ecotone: {
    field: 'ec-phone-field',
    fieldSpan: 'ec-phone-field--span',
    label: 'ec-field__label',
    group: 'ec-phone-group',
    groupCustom: 'ec-phone-group--custom',
    code: 'ec-phone-code',
    codeTrigger: 'ec-phone-code-trigger',
    codeTriggerLabel: 'ec-phone-code-trigger-label',
    codeChevron: 'ec-phone-code-chevron',
    codeList: 'ec-phone-code-list',
    codeOption: 'ec-phone-code-option',
    codeOptionActive: 'ec-phone-code-option--active',
    customWrap: 'ec-phone-custom',
    numberInput: 'ec-phone-number',
    numberWrap: '',
    customInput: 'ec-phone-custom-input',
    srOnly: 'ec-sr-only',
    error: 'ec-phone-field-error',
  },
  wbtw: {
    field: 'wbtw-field',
    fieldSpan: '',
    label: 'wbtw-field-label',
    group: 'wbtw-phone-group',
    groupCustom: 'wbtw-phone-group--custom',
    code: 'wbtw-phone-code',
    codeTrigger: 'wbtw-phone-code-trigger',
    codeTriggerLabel: 'wbtw-phone-code-trigger-label',
    codeChevron: 'wbtw-phone-code-chevron',
    codeList: 'wbtw-phone-code-list',
    codeOption: 'wbtw-phone-code-option',
    codeOptionActive: 'wbtw-phone-code-option--active',
    customWrap: 'wbtw-phone-custom',
    numberInput: '',
    numberWrap: 'wbtw-phone-number',
    customInput: '',
    srOnly: 'wbtw-sr-only',
    error: 'wbtw-field-error',
  },
} as const satisfies Record<string, PhoneInputClassNames>

export type PhoneInputProps = {
  value: PhoneFormValue
  onChange: (next: PhoneFormValue) => void
  label: string
  error?: string | null
  disabled?: boolean
  placeholder?: string
  classNames?: PhoneInputClassNames
  labelId?: string
  /** Fired when keyboard focus leaves the whole phone field. */
  onBlur?: () => void
}

function mergeClassNames(custom?: PhoneInputClassNames): ResolvedClassNames {
  return { ...DEFAULT_CLASS_NAMES, ...custom }
}

function CountryCodeSelect({
  value,
  onChange,
  labelledBy,
  disabled,
  classNames,
}: {
  value: string
  onChange: (countryId: string) => void
  labelledBy: string
  disabled?: boolean
  classNames: ResolvedClassNames
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const selected = getCountryDialOption(value)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const closedLabel = !value
    ? 'Country'
    : selected?.id === OTHER_COUNTRY_ID
      ? 'Other'
      : selected
        ? `${selected.flag} ${selected.code}`
        : 'Country'

  return (
    <div className={classNames.code} ref={rootRef}>
      <button
        type="button"
        className={classNames.codeTrigger}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={labelledBy}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={classNames.codeTriggerLabel}>{closedLabel}</span>
        <span className={classNames.codeChevron} aria-hidden="true" />
      </button>
      {open ? (
        <ul
          className={classNames.codeList}
          id={listId}
          role="listbox"
          aria-labelledby={labelledBy}
        >
          {COUNTRY_DIAL_OPTIONS.map((item) => {
            const optionLabel =
              item.id === OTHER_COUNTRY_ID
                ? item.name
                : `${item.flag} ${item.name} (${item.code})`
            const active = item.id === value
            return (
              <li key={item.id} role="presentation">
                <button
                  type="button"
                  role="option"
                  className={
                    active
                      ? `${classNames.codeOption} ${classNames.codeOptionActive}`
                      : classNames.codeOption
                  }
                  aria-selected={active}
                  onClick={() => {
                    onChange(item.id)
                    setOpen(false)
                  }}
                >
                  {optionLabel}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}

/**
 * Reusable international phone input: country dial select + optional custom
 * dial code + national number. Phone remains optional at the form level.
 */
export function PhoneInput({
  value,
  onChange,
  label,
  error,
  disabled,
  placeholder = 'Phone number',
  classNames: classNamesProp,
  labelId: labelIdProp,
  onBlur,
}: PhoneInputProps) {
  const generatedLabelId = useId()
  const labelId = labelIdProp ?? generatedLabelId
  const customCodeId = useId()
  const numberId = useId()
  const errorId = useId()
  const classNames = mergeClassNames(classNamesProp)
  const isCustom = value.countryId === OTHER_COUNTRY_ID

  const fieldClass = [classNames.field, classNames.fieldSpan].filter(Boolean).join(' ')
  const groupClass = [classNames.group, isCustom ? classNames.groupCustom : '']
    .filter(Boolean)
    .join(' ')

  const patch = (partial: Partial<PhoneFormValue>) => {
    onChange({ ...value, ...partial })
  }

  const numberInput = (
    <input
      id={numberId}
      className={classNames.numberInput || undefined}
      type="tel"
      name="phone"
      inputMode="tel"
      autoComplete="tel-national"
      placeholder={placeholder}
      value={value.phone}
      onChange={(e) => patch({ phone: sanitizePhoneInput(e.target.value) })}
      aria-labelledby={labelId}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? errorId : undefined}
      disabled={disabled}
    />
  )

  return (
    <div
      className={fieldClass}
      data-invalid={error ? 'true' : undefined}
      onBlur={
        onBlur
          ? (event) => {
              const root = event.currentTarget
              window.requestAnimationFrame(() => {
                if (!root.contains(document.activeElement)) onBlur()
              })
            }
          : undefined
      }
    >
      <span className={classNames.label} id={labelId}>
        {label}
      </span>
      <div className={groupClass}>
        <CountryCodeSelect
          value={value.countryId}
          onChange={(countryId) =>
            patch({
              countryId,
              customCode: countryId === OTHER_COUNTRY_ID ? value.customCode : '',
            })
          }
          labelledBy={labelId}
          disabled={disabled}
          classNames={classNames}
        />
        {isCustom ? (
          <label className={classNames.customWrap} htmlFor={customCodeId}>
            <span className={classNames.srOnly}>Custom country code</span>
            <input
              id={customCodeId}
              className={classNames.customInput || undefined}
              type="text"
              name="customCode"
              inputMode="tel"
              autoComplete="tel-country-code"
              placeholder="+00"
              value={value.customCode}
              onChange={(e) => patch({ customCode: e.target.value })}
              aria-labelledby={labelId}
              disabled={disabled}
            />
          </label>
        ) : null}
        {classNames.numberWrap ? (
          <label className={classNames.numberWrap} htmlFor={numberId}>
            <span className={classNames.srOnly}>Phone number</span>
            {numberInput}
          </label>
        ) : (
          numberInput
        )}
      </div>
      {error ? (
        <span className={classNames.error} id={errorId} role="alert">
          {error}
        </span>
      ) : null}
    </div>
  )
}
