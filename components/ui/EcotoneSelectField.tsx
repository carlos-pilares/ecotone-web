import type { SelectHTMLAttributes } from 'react'

import './ecotone-forms.css'

type EcotoneSelectFieldProps = {
  label: string
  error?: string | null
  placeholder?: string
  className?: string
} & SelectHTMLAttributes<HTMLSelectElement>

export function EcotoneSelectField({
  label,
  error,
  placeholder = 'Enter value',
  className,
  id,
  disabled,
  required,
  value,
  children,
  ...rest
}: EcotoneSelectFieldProps) {
  const fieldId = id
  const errorId = fieldId ? `${fieldId}-error` : undefined
  const empty = value === '' || value == null
  const classes = [
    'ec-field',
    'ec-select',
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
      <span className="ec-select__wrap">
        <select
          id={fieldId}
          className="ec-field__control ec-select__control"
          disabled={disabled}
          required={required}
          value={value}
          data-empty={empty ? 'true' : 'false'}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error && errorId ? errorId : undefined}
          {...rest}
        >
          <option value="">{placeholder}</option>
          {children}
        </select>
        <span className="ec-select__chevron" aria-hidden="true" />
      </span>
      {error ? (
        <span className="ec-field__error" id={errorId} role="alert">
          {error}
        </span>
      ) : null}
    </label>
  )
}
