import Link from 'next/link'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

import { IconChevronRight, IconChevronRightBlue } from '@/components/ds/icons'

import './ds.css'

export type EcotoneTextLinkIntent = 'commercial' | 'contextual'
export type EcotoneTextLinkSurface = 'light' | 'cream' | 'dark'

type Shared = {
  intent?: EcotoneTextLinkIntent
  surface?: EcotoneTextLinkSurface
  showIcon?: boolean
  inline?: boolean
  className?: string
  children: ReactNode
}

function Chevron({ intent, surface }: { intent: EcotoneTextLinkIntent; surface: EcotoneTextLinkSurface }) {
  if (surface === 'dark') {
    return intent === 'commercial' ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img className="ds-icon" src="/ds/icons/chevron-right-lightblue.svg" alt="" width={16} height={16} />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img className="ds-icon" src="/ds/icons/chevron-right-cream.svg" alt="" width={16} height={16} />
    )
  }
  return intent === 'commercial' ? <IconChevronRightBlue /> : <IconChevronRight />
}

function classes(
  intent: EcotoneTextLinkIntent,
  surface: EcotoneTextLinkSurface,
  inline: boolean,
  className?: string,
) {
  return [
    'ds-text-link',
    `ds-text-link--${intent}`,
    `ds-text-link--${surface}`,
    inline ? 'ds-text-link--inline' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
}

export function EcotoneTextLink({
  href,
  intent = 'commercial',
  surface = 'light',
  showIcon = true,
  inline = false,
  className,
  children,
  ...rest
}: Shared & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'className' | 'children'>) {
  const classNameValue = classes(intent, surface, inline, className)
  const content = (
    <>
      <span>{children}</span>
      {!inline && showIcon ? <Chevron intent={intent} surface={surface} /> : null}
    </>
  )
  if (/^https?:\/\//i.test(href)) {
    return (
      <a href={href} className={classNameValue} {...rest}>
        {content}
      </a>
    )
  }
  return (
    <Link href={href} className={classNameValue} {...rest}>
      {content}
    </Link>
  )
}

export function EcotoneTextLinkButton({
  intent = 'commercial',
  surface = 'light',
  showIcon = true,
  inline = false,
  className,
  children,
  type = 'button',
  ...rest
}: Shared & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={classes(intent, surface, inline, className)} {...rest}>
      <span>{children}</span>
      {!inline && showIcon ? <Chevron intent={intent} surface={surface} /> : null}
    </button>
  )
}

export function EcotoneTextLinkDecorative({
  intent = 'contextual',
  surface = 'light',
  showIcon = true,
  inline = false,
  className,
  children,
}: Shared) {
  return (
    <span className={classes(intent, surface, inline, className)} aria-hidden="true">
      <span>{children}</span>
      {!inline && showIcon ? <Chevron intent={intent} surface={surface} /> : null}
    </span>
  )
}
