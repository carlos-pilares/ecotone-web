'use client'

import { useMemo } from 'react'

import { useBookingModal } from '@/components/booking/BookingModalContext'
import { CTA_IDS } from '@/lib/ctaIds'
import { trackBookNowClick } from '@/lib/trackBookNowClick'
import { InPageNav } from '@/components/shared/InPageNav'

import type { ExperienceDetailDocument } from './types'

/**
 * Single sticky bar for the detail itinerary page:
 * experience name + duration | Overview + Day 1–N | price + Book
 */
export function ExperienceDetailStickyNav({
  doc,
  activeSectionId,
}: {
  doc: ExperienceDetailDocument
  activeSectionId: string
}) {
  const { openExperienceBooking } = useBookingModal()
  const nav = doc.pageNav
  const bookingSummary = doc.bookingSummary ?? null

  const navLinks = useMemo(
    () => [
      ...(doc.overview
        ? [{ href: `#${doc.overview.id}`, label: 'Overview' }]
        : []),
      ...doc.days.map((day) => ({
        href: `#${day.id}`,
        label: `Day ${day.dayNumber}`,
      })),
    ],
    [doc.overview, doc.days],
  )

  if (!nav) return null

  const hideBookCta = nav.bookVisible === false || !nav.bookLabel?.trim()
  const bookOpensModal = Boolean(bookingSummary) && !hideBookCta
  const bookTracking = {
    cta_id: CTA_IDS.EXPERIENCE_STICKY_BOOK,
    button_location: 'sticky_nav' as const,
    price: nav.fromNum?.trim() || undefined,
    promo_label: nav.promoLabel?.trim() || undefined,
  }
  const bookOptionalContext = bookingSummary
    ? {
        experience_name: bookingSummary.experienceName,
        route: bookingSummary.route,
        program_type: bookingSummary.programType,
      }
    : {}

  const pnavPrice = (
    <div className="pnav-from-price" aria-label={nav.fromAriaLabel}>
      <span className="pnav-from-label">{nav.fromLabel}</span>
      <span className="pnav-from-num">{nav.fromNum}</span>
      <span className="pnav-from-sub">{nav.fromSub}</span>
    </div>
  )

  const ctaSlot =
    hideBookCta ? (
      pnavPrice
    ) : (
      <>
        {pnavPrice}
        {bookOpensModal && bookingSummary ? (
          <button
            type="button"
            className="btn btn-primary"
            style={{ fontSize: 12, padding: '8px 18px' }}
            onClick={(e) => {
              e.preventDefault()
              openExperienceBooking(bookingSummary, bookTracking)
            }}
          >
            {nav.bookLabel}
          </button>
        ) : nav.bookHref?.trim() ? (
          <a
            href={nav.bookHref}
            className="btn btn-primary"
            style={{ fontSize: 12, padding: '8px 18px' }}
            onClick={() => trackBookNowClick({ ...bookTracking, ...bookOptionalContext })}
          >
            {nav.bookLabel}
          </a>
        ) : null}
      </>
    )

  return (
    <InPageNav
      mode="experience"
      title={nav.leadName}
      subtitle={nav.leadDays}
      mobileMetaSlot={nav.fromNum}
      links={navLinks}
      activeHref={`#${activeSectionId}`}
      ctaSlot={ctaSlot}
    />
  )
}
