import type { ButtonHTMLAttributes } from 'react'

import './ds.css'

export function SegmentOption({
  label,
  selected = false,
  className,
  ...rest
}: {
  label: string
  selected?: boolean
  className?: string
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={['ds-segment', selected ? 'ds-segment--selected' : '', className].filter(Boolean).join(' ')}
      aria-pressed={selected}
      {...rest}
    >
      {label}
    </button>
  )
}
