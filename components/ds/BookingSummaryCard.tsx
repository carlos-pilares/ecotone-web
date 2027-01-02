'use client'

import { useBookingModal } from '@/components/booking/BookingModalContext'
import { EcotoneTextLink } from '@/components/ds/EcotoneTextLink'
import { EcotoneButton, EcotoneButtonLink } from '@/components/ui/EcotoneButton'
import { IconClock, IconInformation, IconLeaf } from '@/components/ds/icons'
import { CTA_IDS } from '@/lib/ctaIds'
import { DS_ROUTES } from '@/lib/ds/routes'

import './ds.css'

export function BookingSummaryCard({
  startingPrice = 'USD 1,200',
  facts = [
    { label: 'Routes', value: 'Camanti · Manu Road · Manu Core' },
    { label: 'Group size', value: '2–8 people' },
    { label: 'Duration', value: '3 days – 6 weeks' },
    { label: 'Departure', value: 'Cusco City' },
  ],
  primaryLabel = 'Explore experiences',
  primaryHref = DS_ROUTES.experiences,
  showPrice = true,
  onPrimary,
}: {
  startingPrice?: string
  facts?: { label: string; value: string }[]
  primaryLabel?: string
  primaryHref?: string
  showPrice?: boolean
  onPrimary?: () => void
}) {
  const { openPlanJourney } = useBookingModal()

  return (
    <article className="ds-booking-card">
      {showPrice ? (
        <div className="ds-booking-card__price">
          <p>From</p>
          <p className="ds-booking-card__amount">{startingPrice}</p>
          <p>per person</p>
          <p className="ds-booking-card__note">All-inclusive</p>
        </div>
      ) : null}
      <dl className="ds-booking-card__facts">
        {facts.map((fact) => (
          <div key={fact.label} className="ds-booking-card__fact">
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
      <div className="ds-booking-card__actions">
        {onPrimary ? (
          <EcotoneButton className="ec-btn--block" onClick={onPrimary}>
            {primaryLabel}
          </EcotoneButton>
        ) : (
          <EcotoneButtonLink href={primaryHref} className="ec-btn--block">
            {primaryLabel}
          </EcotoneButtonLink>
        )}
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
        By booking, you agree to our{' '}
        <EcotoneTextLink href={DS_ROUTES.terms} intent="contextual" surface="light" inline>
          Terms & Conditions.
        </EcotoneTextLink>
      </p>
    </article>
  )
}
