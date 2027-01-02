'use client'

import Link from 'next/link'

import { ExperiencePriceDisplay } from '@/components/experience/ExperiencePriceDisplay'
import { EcotoneBadge } from '@/components/ds/EcotoneBadge'
import { IconChevronRightWhite } from '@/components/ds/icons'
import type { ExperienceCardData } from '@/lib/experienceCardData'
import {
  formatExperienceCardPriceDisplayWithPromotions,
  type ExperienceCardPriceDisplay,
} from '@/lib/formatExperiencePrice'
import type { PromotionDoc } from '@/lib/promotionTypes'
import {
  parseExperienceSlugFromHref,
  trackExperienceCardClick,
  type ExperienceCardClickSourceSection,
} from '@/lib/trackExperienceAnalytics'
import { V2Picture } from '@/lib/v2/picture'

import './experience-card.css'
import './experience-price-display.css'

export type ExperienceCardLayout = 'listing' | 'standard' | 'editorial' | 'rail'
export type ExperienceCardSurface = 'light' | 'cream'

export type ExperienceCardProps = {
  card: ExperienceCardData
  variant?: 'standard' | 'compact'
  /** `listing` is the production default. `standard`, `editorial` and `rail` follow the Design System. */
  layout?: ExperienceCardLayout
  surface?: ExperienceCardSurface
  className?: string
  /** Passed to root element for route tab filtering on `/routes`. */
  dataRoute?: string
  promotions?: PromotionDoc[] | null
  /** Visual-only price row. When set, skips promotion / price formatting. */
  priceDisplay?: ExperienceCardPriceDisplay
  /** Optional media overlay (e.g. a promotional badge). */
  mediaBadge?: string
  /** GA4 `experience_card_click` source when linking to `/experiences/...`. */
  sourceSection?: ExperienceCardClickSourceSection
}

function ExperienceCardPrice({
  card,
  promotions,
  priceDisplay,
}: {
  card: ExperienceCardData
  promotions?: PromotionDoc[] | null
  priceDisplay?: ExperienceCardPriceDisplay
}) {
  const display =
    priceDisplay ??
    formatExperienceCardPriceDisplayWithPromotions(
      {
        price: card.price,
        priceLabel: card.priceLabel,
        experienceId: card.experienceId,
        routeRefId: card.routeRefId,
        routeSlug: card.routeSlug,
        programType: card.programType,
      },
      promotions,
    )
  if (display.kind === 'enquire') {
    return (
      <ExperiencePriceDisplay
        display={display}
        className="experience-card__price experience-card__price--enquire"
        showPromoLabel
      />
    )
  }
  return <ExperiencePriceDisplay display={display} showPromoLabel />
}

function ExperienceCardEditorialPrice({ label, note }: { label: string; note?: string }) {
  const fromMatch = /^From\s+(.+)$/i.exec(label.trim())
  return (
    <div className="experience-card__price-block">
      {fromMatch ? (
        <p className="experience-card__price experience-card__price--from">
          <span className="experience-card__price-from">From</span>
          <span className="experience-card__price-amount">{fromMatch[1]}</span>
        </p>
      ) : (
        <p className="experience-card__price">{label}</p>
      )}
      {note ? <p className="experience-card__price-note">{note}</p> : null}
    </div>
  )
}

function CardArrow() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <line x1="2" y1="6" x2="10" y2="6" />
      <polyline points="7 3 10 6 7 9" />
    </svg>
  )
}

export function ExperienceCard({
  card,
  variant = 'standard',
  layout = 'listing',
  surface = 'light',
  className,
  dataRoute,
  promotions,
  priceDisplay,
  mediaBadge,
  sourceSection,
}: ExperienceCardProps) {
  const cta = (card.ctaLabel?.trim() || 'View').replace(/\s*→\s*$/, '')
  const isDesignSystem = layout === 'standard' || layout === 'editorial' || layout === 'rail'
  const showCategory = layout === 'standard' || layout === 'rail'
  const rootClass = [
    'experience-card',
    variant === 'compact' && !isDesignSystem ? 'experience-card--compact' : '',
    isDesignSystem ? 'experience-card--ds' : '',
    layout === 'standard' ? 'experience-card--standard' : '',
    layout === 'editorial' ? 'experience-card--editorial' : '',
    layout === 'rail' ? 'experience-card--rail' : '',
    isDesignSystem && surface === 'cream' ? 'experience-card--cream' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')
  const isExternal = /^https?:\/\//i.test(card.href)
  const experienceSlug = !isExternal ? parseExperienceSlugFromHref(card.href) : null

  const onExperienceNavigate = () => {
    if (!sourceSection || !experienceSlug) return
    trackExperienceCardClick({
      experience_name: card.title,
      experience_slug: experienceSlug,
      source_section: sourceSection,
      route: card.routeSlug ?? card.routeLabel,
      program_type: card.programType ?? undefined,
    })
  }

  const duration = card.durationLabel
  const destination = card.destinationLabel ?? card.routeLabel
  const badge = card.badgeLabel ?? card.programTypeLabel
  const priceText = card.priceLabel ?? (card.price != null ? `From USD ${card.price}` : 'Price on request')

  const body = isDesignSystem ? (
    <>
      <div className="experience-card__media">
        {card.imageBase ? (
          <V2Picture
            base={card.imageBase}
            alt={card.imageAlt}
            width={layout === 'editorial' ? 1176 : 768}
            height={layout === 'editorial' ? 736 : 480}
          />
        ) : (
          <img
            src={card.imageUrl}
            alt={card.imageAlt}
            loading="lazy"
            width={layout === 'editorial' ? 1176 : 768}
            height={layout === 'editorial' ? 736 : 480}
          />
        )}
      </div>
      <div className="experience-card__content">
        {showCategory && badge ? <EcotoneBadge label={badge} tone="plain" /> : null}
        <h3 className="experience-card__title">{card.title}</h3>
        {duration || destination ? (
          <p className="experience-card__meta">
            {duration ? <span>{duration}</span> : null}
            {duration && destination ? <span aria-hidden="true">·</span> : null}
            {destination ? <span>{destination}</span> : null}
          </p>
        ) : null}
        {card.description ? <p className="experience-card__desc">{card.description}</p> : null}
        <div className="experience-card__foot">
          <ExperienceCardEditorialPrice label={priceText} note={card.priceNote} />
          <span className="experience-card__icon" aria-hidden="true">
            <span className="experience-card__icon-control">
              <IconChevronRightWhite />
            </span>
          </span>
        </div>
      </div>
    </>
  ) : (
    <>
      <div className="experience-card__media">
        <img src={card.imageUrl} alt={card.imageAlt} loading="lazy" width={600} height={400} />
        {mediaBadge ? <span className="experience-card__promo-badge">{mediaBadge}</span> : null}
        {card.routeLabel ? <span className="experience-card__route-pill">{card.routeLabel}</span> : null}
      </div>
      <div className="experience-card__content">
        {card.programTypeLabel ? <p className="experience-card__program">{card.programTypeLabel}</p> : null}
        <h3 className="experience-card__title">{card.title}</h3>
        {card.description ? <p className="experience-card__desc">{card.description}</p> : null}
        <div className="experience-card__foot">
          <ExperienceCardPrice card={card} promotions={promotions} priceDisplay={priceDisplay} />
          <span className="experience-card__cta">
            {cta} <CardArrow />
          </span>
        </div>
      </div>
    </>
  )

  if (isExternal) {
    return (
      <a
        href={card.href}
        className={rootClass}
        data-route={dataRoute ?? card.routeSlug}
        target="_blank"
        rel="noopener noreferrer"
      >
        {body}
      </a>
    )
  }

  return (
    <Link
      href={card.href}
      className={rootClass}
      data-route={dataRoute ?? card.routeSlug}
      onClick={onExperienceNavigate}
    >
      {body}
    </Link>
  )
}
