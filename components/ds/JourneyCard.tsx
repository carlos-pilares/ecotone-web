'use client'

import { useState } from 'react'

import { EcotoneModal } from '@/components/ds/EcotoneModal'
import { IconPlus } from '@/components/ds/icons'
import { EcotoneIconButton } from '@/components/ui/EcotoneIconButton'
import { V2Picture } from '@/lib/v2/picture'

import './ds.css'

export type JourneyCardDensity = 'extended' | 'compact'
export type JourneyCardLayout = 'stack' | 'horizontal'

export function JourneyCard({
  imageUrl,
  imageAlt,
  imageBase,
  images,
  eyebrow = 'FIELD RESEARCH',
  title,
  description,
  actionLabel,
  density = 'extended',
  layout = 'stack',
  containedModal = false,
  defaultOpen = false,
  onReveal,
}: {
  imageUrl: string
  imageAlt: string
  imageBase?: string
  images?: { src: string; alt: string }[]
  eyebrow?: string
  title: string
  description: string
  actionLabel?: string
  density?: JourneyCardDensity
  layout?: JourneyCardLayout
  containedModal?: boolean
  defaultOpen?: boolean
  onReveal?: () => void
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div
      className={[
        'ds-journey-card-host',
        containedModal ? 'ds-journey-card-host--contained' : '',
        layout === 'horizontal' ? 'ds-journey-card-host--horizontal' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <article className={`ds-journey-card ds-journey-card--${density}${layout === 'horizontal' ? ' ds-journey-card--horizontal' : ''}`}>
        <div className="ds-journey-card__media">
          {imageBase ? (
            <V2Picture base={imageBase} alt={imageAlt} width={1176} height={784} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt={imageAlt} loading="lazy" width={1176} height={784} />
          )}
        </div>
        <div className="ds-journey-card__body">
          {eyebrow ? <p className="ds-journey-card__eyebrow">{eyebrow}</p> : null}
          <h3 className="ds-journey-card__title">{title}</h3>
          <p className="ds-journey-card__desc">{description}</p>
          <div className="ds-journey-card__action">
            {actionLabel ? <p className="ds-journey-card__action-label">{actionLabel}</p> : <span />}
            <EcotoneIconButton
              surface="light"
              aria-label={`${actionLabel ?? 'Open'}: ${title}`}
              aria-haspopup="dialog"
              aria-expanded={onReveal ? undefined : open}
              onClick={() => (onReveal ? onReveal() : setOpen(true))}
              icon={<IconPlus tone="light" size={24} />}
            />
          </div>
        </div>
      </article>
      {onReveal ? null : (
        <EcotoneModal
          open={open}
          onClose={() => setOpen(false)}
          title={title}
          description={description}
          imageUrl={imageUrl}
          imageAlt={imageAlt}
          images={images}
          contained={containedModal}
        />
      )}
    </div>
  )
}
