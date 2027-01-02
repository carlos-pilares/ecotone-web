'use client'

import { useState } from 'react'

import { CardRail } from '@/components/ds/CardRail'
import { DotPagination } from '@/components/ds/DotPagination'
import { EcotoneRating } from '@/components/ds/EcotoneRating'
import { ReviewCard } from '@/components/ds/ReviewCard'
import { SectionOpening } from '@/components/ds/SectionOpening'

import './ds.css'

function isTripadvisorSource(source: string | undefined): boolean {
  return Boolean(source && /tripadvisor/i.test(source.trim()))
}

export function TestimonialsSection({
  surface = 'cream',
  aggregateRating = '4.9',
  ratingSource = 'Trustpilot',
  showRatingSource = true,
  showAggregateRating = true,
  reviews,
  quotes,
}: {
  surface?: 'cream' | 'dark'
  aggregateRating?: string
  /** Platform that owns the aggregate rating. Tripadvisor pages omit the Trustpilot mark. */
  ratingSource?: string
  showRatingSource?: boolean
  showAggregateRating?: boolean
  reviews: { quote: string; name: string; category: string; source: string; rating?: string }[]
  quotes: { quote: string; attribution: string }[]
}) {
  const [active, setActive] = useState(0)
  const featured = quotes[active] ?? quotes[0]
  const ratingSurface = surface === 'dark' ? 'dark' : 'light'
  const showTrustpilot = showRatingSource && !isTripadvisorSource(ratingSource)

  return (
    <section className={`ds-testimonials ds-testimonials--${surface}`}>
      <div className="ds-testimonials__header">
        <SectionOpening
          eyebrow="WHAT GUESTS SAY"
          headline="Reviews"
          surface={surface === 'dark' ? 'dark' : 'cream'}
        />
        {showAggregateRating ? (
          <div className="ds-rating-group">
            <p className="ds-testimonials__score">{aggregateRating}</p>
            <EcotoneRating surface={ratingSurface} />
            <p className="ds-rating-group__label">Guest rating</p>
            {showTrustpilot ? (
              <span className="ds-testimonials__trustpilot">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={surface === 'dark' ? '/ds/brand/trustpilot-on-dark.png' : '/ds/brand/trustpilot-dark.png'}
                  alt="Trustpilot"
                  width={100}
                  height={24}
                />
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="ds-testimonials__featured">
        <p className="ds-testimonials__quote">{featured.quote}</p>
        <p className="ds-testimonials__attr">{featured.attribution}</p>
        <DotPagination
          count={quotes.length}
          active={active}
          onChange={setActive}
          surface={ratingSurface}
        />
      </div>
      <CardRail label="Guest reviews" gap="reviews" tone={surface === 'dark' ? 'clear-dark' : 'on-cream'}>
        {reviews.map((review) => (
          <ReviewCard
            key={review.name}
            quote={review.quote}
            name={review.name}
            category={review.category}
            source={review.source}
            rating={review.rating}
            surface={surface === 'dark' ? 'dark' : 'light'}
          />
        ))}
      </CardRail>
    </section>
  )
}
