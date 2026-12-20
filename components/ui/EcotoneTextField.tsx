import type { InputHTMLAttributes } from 'react'

import './ecotone-forms.css'

type EcotoneTextFieldProps = {
  label: string
  error?: string | null
  className?: string
} & InputHTMLAttributes<HTMLInputElement>

export function EcotoneTextField({
  label,
  error,
  className,
  id,
  disabled,
  required,
  ...rest
}: EcotoneTextFieldProps) {
  const fieldId = id
  const errorId = fieldId ? `${fieldId}-error` : undefined
  const classes = [
    'ec-field',
    error ? 'ec-field--error' : '',
    disabled ? 'ec-field--disabled' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <label className={classes} htmlFor={fieldId}>
      <span className="ec-field__label">
        {label}
        {required ? ' *' : ''}
      </span>
      <input
        id={fieldId}
        className="ec-field__control"
        disabled={disabled}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error && errorId ? errorId : undefined}
        {...rest}
      />
      {error ? (
        <span className="ec-field__error" id={errorId} role="alert">
          {error}
        </span>
      ) : null}
    </label>
  )
}
