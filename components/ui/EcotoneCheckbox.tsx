'use client'

import type { ButtonHTMLAttributes } from 'react'

import './ecotone-forms.css'

type EcotoneCheckboxProps = {
  label: string
  checked: boolean
  className?: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>

export function EcotoneCheckbox({
  label,
  checked,
  className,
  disabled,
  ...rest
}: EcotoneCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      disabled={disabled}
      className={['ec-checkbox', className].filter(Boolean).join(' ')}
      {...rest}
    >
      <span className="ec-checkbox__box" aria-hidden="true">
        {checked ? <span className="ec-checkbox__check" /> : null}
      </span>
      <span className="ec-checkbox__label">{label}</span>
    </button>
  )
}
