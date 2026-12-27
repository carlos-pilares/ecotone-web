'use client'

import Link from 'next/link'

import { useBookingModal } from '@/components/booking/BookingModalContext'
import { EcotoneButton, EcotoneButtonLink } from '@/components/ui/EcotoneButton'
import { IconClock, IconInformation, IconLeaf } from '@/components/ds/icons'
import { CTA_IDS } from '@/lib/ctaIds'
import { DS_ROUTES } from '@/lib/ds/routes'

import './ds.css'

export function BookingSummaryCard({
  startingPrice = 'USD 986',
  facts = [
    { label: 'Routes', value: 'Camanti · Manu Road · Manu Core' },
    { label: 'Group size', value: '2–8 people' },
    { label: 'Duration', value: '3 days – 6 weeks' },
    { label: 'Departure', value: 'Cusco City' },
  ],
}: {
  startingPrice?: string
  facts?: { label: string; value: string }[]
}) {
  const { openPlanJourney } = useBookingModal()

  return (
    <article className="ds-booking-card">
      <div className="ds-booking-card__price">
        <p>From</p>
        <p className="ds-booking-card__amount">{startingPrice}</p>
        <p>per person</p>
        <p className="ds-booking-card__note">All-inclusive</p>
      </div>
      <dl className="ds-booking-card__facts">
        {facts.map((fact) => (
          <div key={fact.label} className="ds-booking-card__fact">
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
      <div className="ds-booking-card__actions">
        <EcotoneButtonLink href={DS_ROUTES.experiences} className="ec-btn--block">
          Explore experiences
        </EcotoneButtonLink>
        <EcotoneButton
          variant="secondary"
          className="ec-btn--block"
          onClick={() =>
            openPlanJourney({
              cta_id: CTA_IDS.HEADER_BOOK_NOW,
              button_location: 'reserve_section',
            })
          }
        >
          Talk to us
        </EcotoneButton>
      </div>
      <div className="ds-booking-card__rule" />
      <ul className="ds-booking-card__trust">
        <li>
          <IconInformation /> Secure payment
        </li>
        <li>
          <IconLeaf /> Supports conservation
        </li>
        <li>
          <IconClock /> Free cancellation*
        </li>
      </ul>
      <p className="ds-booking-card__terms">
        By booking, you agree to our <Link href={DS_ROUTES.terms}>Terms & Conditions.</Link>
      </p>
    </article>
  )
}
