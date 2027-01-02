import { BookingSummaryCard } from '@/components/ds/BookingSummaryCard'
import { V2Picture } from '@/lib/v2/picture'

import './ds.css'

export function BookingConversion({
  imageUrl = '/manu-field-crew-2027/stay-panorama/desktop.webp',
  imageAlt = 'Manu river at dusk',
  imageBase,
  eyebrow = 'RESERVE YOUR SPOT',
  headline = 'Ready to immerse yourself in the rainforest?',
  body = 'Choose an immersive experience with expert guidance, or let us design something entirely yours.',
  startingPrice,
  facts,
  primaryLabel,
  primaryHref,
  showPrice = true,
  onPrimary,
}: {
  imageUrl?: string
  imageAlt?: string
  imageBase?: string
  eyebrow?: string
  headline?: string
  body?: string
  startingPrice?: string
  facts?: { label: string; value: string }[]
  primaryLabel?: string
  primaryHref?: string
  showPrice?: boolean
  onPrimary?: () => void
}) {
  return (
    <section className="ds-booking-conversion">
      <div className="ds-booking-conversion__copy">
        <p className="ds-eyebrow">{eyebrow}</p>
        <h2 className="ds-booking-conversion__headline">{headline}</h2>
        <p className="ds-body">{body}</p>
        {imageBase ? (
          <V2Picture
            base={imageBase}
            alt={imageAlt}
            className="ds-booking-conversion__media"
            width={656}
            height={300}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="ds-booking-conversion__media" src={imageUrl} alt={imageAlt} width={656} height={300} />
        )}
      </div>
      <BookingSummaryCard
        startingPrice={startingPrice}
        facts={facts}
        primaryLabel={primaryLabel}
        primaryHref={primaryHref}
        showPrice={showPrice}
        onPrimary={onPrimary}
      />
    </section>
  )
}
