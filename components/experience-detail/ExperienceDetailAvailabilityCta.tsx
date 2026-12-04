'use client'

import type { MouseEvent } from 'react'

import { useBookingModal } from '@/components/booking/BookingModalContext'
import { CTA_IDS } from '@/lib/ctaIds'

type Props = {
  className?: string
  label?: string
}

/** Opens the same Plan journey booking modal used across Ecotone. */
export function ExperienceDetailAvailabilityCta({
  className,
  label = 'See Availability',
}: Props) {
  const { openPlanJourney } = useBookingModal()

  const open = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    openPlanJourney({
      cta_id: CTA_IDS.EXPERIENCE_STICKY_BOOK,
      button_location: 'sticky_nav',
    })
  }

  return (
    <button type="button" className={className ?? 'btn btn-primary'} onClick={open}>
      {label}
    </button>
  )
}
