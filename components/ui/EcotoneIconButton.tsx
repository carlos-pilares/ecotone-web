import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from 'react'

import './ecotone-icon-button.css'

export type EcotoneIconButtonSurface =
  | 'light'
  | 'dark'
  | 'accent'
  | 'clear'
  | 'clear-dark'
  | 'on-cream'

type EcotoneIconButtonProps = {
  surface?: EcotoneIconButtonSurface
  icon?: ReactNode
  className?: string
  ref?: Ref<HTMLButtonElement>
} & ButtonHTMLAttributes<HTMLButtonElement>

function CloseIcon() {
  return (
    <svg
      className="ec-icon-btn__icon"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function EcotoneIconButton({
  surface = 'light',
  icon,
  className,
  children,
  type = 'button',
  ref,
  ...rest
}: EcotoneIconButtonProps) {
  const classes = ['ec-icon-btn', `ec-icon-btn--${surface}`, className]
    .filter(Boolean)
    .join(' ')

  return (
    <button ref={ref} type={type} className={classes} {...rest}>
      <span className="ec-icon-btn__control">{icon ?? children ?? <CloseIcon />}</span>
    </button>
  )
}

export function EcotoneIconButtonLink({
  surface = 'light',
  icon,
  className,
  children,
  ...rest
}: {
  surface?: EcotoneIconButtonSurface
  icon?: ReactNode
  className?: string
} & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const classes = ['ec-icon-btn', `ec-icon-btn--${surface}`, className]
    .filter(Boolean)
    .join(' ')

  return (
    <a className={classes} {...rest}>
      <span className="ec-icon-btn__control">{icon ?? children}</span>
    </a>
  )
}
