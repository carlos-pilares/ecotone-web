'use client'

import { useState } from 'react'

import { CardRail } from '@/components/ds/CardRail'
import { DotPagination } from '@/components/ds/DotPagination'
import { EcotoneRating } from '@/components/ds/EcotoneRating'
import { ReviewCard } from '@/components/ds/ReviewCard'
import { SectionOpening } from '@/components/ds/SectionOpening'

import './ds.css'

export function TestimonialsSection({
  surface = 'cream',
  aggregateRating = '4.9',
  reviews,
  quotes,
}: {
  surface?: 'cream' | 'dark'
  aggregateRating?: string
  reviews: { quote: string; name: string; category: string; source: string }[]
  quotes: { quote: string; attribution: string }[]
}) {
  const [active, setActive] = useState(0)
  const featured = quotes[active] ?? quotes[0]

  return (
    <section className={`ds-testimonials ds-testimonials--${surface}`}>
      <div className="ds-testimonials__header">
        <SectionOpening
          eyebrow="WHAT GUESTS SAY"
          headline="Reviews"
          surface={surface === 'dark' ? 'dark' : 'cream'}
        />
        <div className="ds-testimonials__aggregate">
          <p className="ds-testimonials__score">{aggregateRating}</p>
          <EcotoneRating surface={surface === 'dark' ? 'dark' : 'light'} />
          <p>Guest rating</p>
          <p className="ds-testimonials__trustpilot">Trustpilot logo pending</p>
        </div>
      </div>
      <div className="ds-testimonials__featured">
        <p className="ds-testimonials__quote">{featured.quote}</p>
        <p className="ds-testimonials__attr">{featured.attribution}</p>
        <DotPagination
          count={quotes.length}
          active={active}
          onChange={setActive}
          surface={surface === 'dark' ? 'dark' : 'light'}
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
            surface={surface === 'dark' ? 'dark' : 'light'}
          />
        ))}
      </CardRail>
    </section>
  )
}
