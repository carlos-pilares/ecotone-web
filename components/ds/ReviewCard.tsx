import { EcotoneRating } from '@/components/ds/EcotoneRating'
import { EcotoneTextLinkDecorative } from '@/components/ds/EcotoneTextLink'

import './ds.css'

export type ReviewCardSurface = 'light' | 'cream' | 'dark'

export function ReviewCard({
  quote,
  name,
  category,
  source,
  rating,
  showStars = true,
  showSource = true,
  showFullReview = false,
  surface = 'light',
}: {
  quote: string
  name: string
  category: string
  source?: string
  rating?: string
  showStars?: boolean
  showSource?: boolean
  showFullReview?: boolean
  surface?: ReviewCardSurface
}) {
  return (
    <article className={`ds-review-card ds-review-card--${surface}`}>
      {showStars ? <EcotoneRating surface={surface === 'dark' ? 'dark' : 'light'} /> : null}
      {rating ? <p className="ds-review-card__rating">{rating}</p> : null}
      <p className="ds-review-card__quote">{quote}</p>
      <div className="ds-review-card__attr">
        <p className="ds-review-card__name">{name}</p>
        <p className="ds-review-card__category">{category}</p>
        {showSource && source ? <p className="ds-review-card__source">{source}</p> : null}
      </div>
      {showFullReview ? (
        <EcotoneTextLinkDecorative intent="contextual" surface={surface === 'dark' ? 'dark' : 'light'}>
          Learn more
        </EcotoneTextLinkDecorative>
      ) : null}
    </article>
  )
}
