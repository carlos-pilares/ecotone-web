import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

import './ecotone-button.css'

const variantClass = {
  primary: 'ec-btn ec-btn--primary',
  secondary: 'ec-btn ec-btn--secondary',
  ghost: 'ec-btn ec-btn--ghost',
  text: 'ec-btn ec-btn--text',
} as const

type Variant = keyof typeof variantClass
type Size = 'standard' | 'compact'

type BaseProps = {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
}

function classNames(v: Variant, size: Size, className?: string) {
  return [variantClass[v], size === 'compact' ? 'ec-btn--compact' : '', className]
    .filter(Boolean)
    .join(' ')
    .trim()
}

export function EcotoneButton({
  variant = 'primary',
  size = 'standard',
  className,
  children,
  type = 'button',
  ...rest
}: BaseProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={classNames(variant, size, className)} {...rest}>
      {children}
    </button>
  )
}

export function EcotoneButtonLink({
  variant = 'primary',
  size = 'standard',
  className,
  children,
  ...rest
}: BaseProps & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={classNames(variant, size, className)} {...rest}>
      {children}
    </a>
  )
}
