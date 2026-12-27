import Link from 'next/link'

import { IconChevronRight } from '@/components/ds/icons'

import './ds.css'

export function MenuItem({
  label,
  href,
  active = false,
  breakpoint = 'desktop',
  onClick,
}: {
  label: string
  href?: string
  active?: boolean
  breakpoint?: 'desktop' | 'mobile'
  onClick?: () => void
}) {
  const className = [
    'ds-menu-item',
    `ds-menu-item--${breakpoint}`,
    active ? 'ds-menu-item--active' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      <span>{label}</span>
      <IconChevronRight />
    </>
  )

  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick} aria-pressed={active}>
        {content}
      </button>
    )
  }

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    )
  }

  return <div className={className}>{content}</div>
}
