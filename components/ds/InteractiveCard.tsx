'use client'

import Link from 'next/link'
import { useState, type ReactNode } from 'react'

import { EcotoneModal } from '@/components/ds/EcotoneModal'
import { IconChevronRightWhite, IconExternalDark, IconPlus } from '@/components/ds/icons'
import { EcotoneIconButton } from '@/components/ui/EcotoneIconButton'
import { DS_ROUTES } from '@/lib/ds/routes'
import { V2Picture } from '@/lib/v2/picture'

import './ds.css'

export type InteractiveCardLayout = 'photo' | 'editorial' | 'editorial-icon'
export type InteractiveCardAction = 'reveal' | 'navigate' | 'external' | 'none'
export type InteractiveCardSurface = 'default' | 'light' | 'cream' | 'dark' | 'accent'

export function InteractiveCard({
  title,
  description,
  eyebrow,
  imageUrl,
  imageAlt,
  imageBase,
  href,
  layout = 'photo',
  action = 'none',
  surface = 'default',
  icon,
  modalTitle,
  modalDescription,
  modalImageUrl,
  modalImageAlt,
  modalActionLabel = 'Explore programme',
  modalActionHref,
  containedModal = false,
  defaultOpen = false,
}: {
  title: string
  description: string
  eyebrow?: string
  imageUrl?: string
  imageAlt?: string
  imageBase?: string
  href?: string
  layout?: InteractiveCardLayout
  action?: InteractiveCardAction
  surface?: InteractiveCardSurface
  icon?: ReactNode
  modalTitle?: string
  modalDescription?: string
  modalImageUrl?: string
  modalImageAlt?: string
  modalActionLabel?: string
  modalActionHref?: string
  containedModal?: boolean
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  const className = [
    'ds-interactive-card',
    `ds-interactive-card--${layout}`,
    `ds-interactive-card--${surface}`,
    action === 'none' ? 'ds-interactive-card--static' : '',
  ]
    .filter(Boolean)
    .join(' ')
  const iconSurface = surface === 'dark' ? 'dark' : 'light'
  const plusTone = surface === 'dark' ? 'dark' : 'light'

  const body = (
    <>
      {layout === 'photo' && (imageUrl || imageBase) ? (
        <div className="ds-interactive-card__media">
          {imageBase ? (
            <V2Picture base={imageBase} alt={imageAlt ?? ''} width={768} height={480} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt={imageAlt ?? ''} loading="lazy" width={768} height={480} />
          )}
        </div>
      ) : null}
      <div className="ds-interactive-card__body">
        {layout === 'editorial-icon' ? <div className="ds-interactive-card__icon">{icon}</div> : null}
        {eyebrow ? <p className="ds-interactive-card__eyebrow">{eyebrow}</p> : null}
        <h3 className="ds-interactive-card__title">{title}</h3>
        <p className="ds-interactive-card__desc">{description}</p>
        {action === 'reveal' ? (
          <EcotoneIconButton
            className="ds-interactive-card__action"
            surface={iconSurface}
            aria-label="Show details"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            icon={<IconPlus tone={plusTone} size={24} />}
          />
        ) : null}
        {action === 'navigate' || action === 'external' ? (
          <span className={`ec-icon-btn ec-icon-btn--${iconSurface} ds-interactive-card__action`} aria-hidden="true">
            <span className="ec-icon-btn__control">
              {action === 'external' && surface === 'dark' ? <IconExternalDark /> : <IconChevronRightWhite />}
            </span>
          </span>
        ) : null}
      </div>
    </>
  )

  const card =
    (action === 'navigate' || action === 'external') && href ? (
      action === 'external' || /^https?:\/\//i.test(href) ? (
        <a href={href} className={className} target="_blank" rel="noopener noreferrer">
          {body}
        </a>
      ) : (
        <Link href={href} className={className}>
          {body}
        </Link>
      )
    ) : (
      <article className={className}>{body}</article>
    )

  if (action !== 'reveal') return card

  return (
    <div className={['ds-interactive-card-host', containedModal ? 'ds-interactive-card-host--contained' : ''].filter(Boolean).join(' ')}>
      {card}
      <EcotoneModal
        open={open}
        onClose={() => setOpen(false)}
        title={modalTitle ?? title}
        description={modalDescription ?? description}
        imageUrl={modalImageUrl ?? imageUrl}
        imageAlt={modalImageAlt ?? imageAlt}
        actionLabel={modalActionLabel}
        actionHref={modalActionHref ?? href ?? DS_ROUTES.experiencesDetail.conservationSeason}
        contained={containedModal}
      />
    </div>
  )
}
