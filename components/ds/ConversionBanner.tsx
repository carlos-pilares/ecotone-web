'use client'

import { useBookingModal } from '@/components/booking/BookingModalContext'
import { EcotoneButton } from '@/components/ui/EcotoneButton'
import { CTA_IDS, type CtaId } from '@/lib/ctaIds'

import './ds.css'

export function ConversionBanner({
  eyebrow = 'TAILOR-MADE JOURNEYS',
  title = 'Design your own programme.',
  description = 'Create a journey around your interests, pace and travel dates.',
  ctaId = CTA_IDS.HOME_DESIGN_PROGRAM,
}: {
  eyebrow?: string
  title?: string
  description?: string
  ctaId?: CtaId
}) {
  const { openPlanJourney } = useBookingModal()

  return (
    <section className="ds-conversion-banner">
      <div className="ds-conversion-banner__copy">
        <p className="ds-conversion-banner__eyebrow">{eyebrow}</p>
        <h2 className="ds-conversion-banner__title">{title}</h2>
        <p className="ds-conversion-banner__desc">{description}</p>
      </div>
      <EcotoneButton
        onClick={() =>
          openPlanJourney({
            cta_id: ctaId,
            button_location: 'reserve_section',
          })
        }
      >
        Design my journey
      </EcotoneButton>
    </section>
  )
}
