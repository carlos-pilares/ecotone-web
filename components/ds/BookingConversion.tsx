import { BookingSummaryCard } from '@/components/ds/BookingSummaryCard'

import './ds.css'

export function BookingConversion({
  imageUrl = '/manu-field-crew-2027/stay-panorama/desktop.webp',
  imageAlt = 'Manu river at dusk',
}: {
  imageUrl?: string
  imageAlt?: string
}) {
  return (
    <section className="ds-booking-conversion">
      <div className="ds-booking-conversion__copy">
        <p className="ds-eyebrow">RESERVE YOUR SPOT</p>
        <h2 className="ds-booking-conversion__headline">Ready to immerse yourself in the rainforest?</h2>
        <p className="ds-body">
          Choose an immersive experience with expert guidance, or let us design something entirely yours.
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ds-booking-conversion__media" src={imageUrl} alt={imageAlt} width={656} height={300} />
      </div>
      <BookingSummaryCard />
    </section>
  )
}
