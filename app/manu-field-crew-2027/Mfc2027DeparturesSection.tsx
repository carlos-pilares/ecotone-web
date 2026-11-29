'use client'

import { useState } from 'react'

import { Mfc2027CtaLink } from './Mfc2027CtaLink'
import {
  formatMfc2027CompactDateLine,
  getMfc2027FeaturedDepartures,
  getMfc2027RemainingDepartures,
  MFC2027_CTA_GET_FULL_PROGRAMME,
  MFC2027_DEPARTURES,
  MFC2027_DURATION_DETAIL,
  MFC2027_DURATION_LABEL,
  MFC2027_PRICE_FROM_DISPLAY,
  type Mfc2027Departure,
} from './mfc2027-campaign'

function DepartureRow({ departure }: { departure: Mfc2027Departure }) {
  return (
    <li className="mfc2027-dep-row">
      <span className="mfc2027-dep-row__month">{departure.monthLabel}</span>
      <span className="mfc2027-dep-row__dates">
        {formatMfc2027CompactDateLine(departure)}
      </span>
    </li>
  )
}

export function Mfc2027DeparturesSection() {
  const [showAll, setShowAll] = useState(false)
  const featured = getMfc2027FeaturedDepartures()
  const remaining = getMfc2027RemainingDepartures()
  const visible = showAll ? [...featured, ...remaining] : featured

  return (
    <section id="departures-2027" className="mcv-section mcv-section--warm mfc2027-anchor">
      <div className="mcv-container">
        <p className="mfc2027-section-eyebrow">Plan your adventure</p>
        <h2 className="mcv-section-title mcv-section-title--large">
          Find your 2027 departure.
        </h2>
        <p className="mfc2027-section-intro">
          Fixed departures throughout 2027. Find the dates that work for you.
        </p>

        <div className="mfc2027-dep-meta" aria-label="Programme duration and price">
          <div className="mfc2027-dep-meta__item">
            <span className="mfc2027-dep-meta__label">Experience</span>
            <span className="mfc2027-dep-meta__value">{MFC2027_DURATION_LABEL}</span>
          </div>
          <div className="mfc2027-dep-meta__item">
            <span className="mfc2027-dep-meta__label">Programme duration</span>
            <span className="mfc2027-dep-meta__value">{MFC2027_DURATION_DETAIL}</span>
          </div>
          <div className="mfc2027-dep-meta__item">
            <span className="mfc2027-dep-meta__label">Price</span>
            <span className="mfc2027-dep-meta__value">{MFC2027_PRICE_FROM_DISPLAY}</span>
          </div>
        </div>
        {/* CONTENT RESOLVED (2026-11-29): “Four weeks” is approved commercial positioning.
            Exact itinerary remains 33 days / 32 nights (incl. accommodation outside MLC).
            No extra explanatory landing copy — keep four-week framing in marketing. */}

        <ul className="mfc2027-dep-list" aria-label="2027 departures">
          {visible.map((departure) => (
            <DepartureRow key={departure.key} departure={departure} />
          ))}
        </ul>

        <div className="mfc2027-dep-actions">
          {!showAll && remaining.length > 0 ? (
            <button
              type="button"
              className="mfc2027-dep-expand"
              onClick={() => setShowAll(true)}
              aria-expanded={false}
            >
              View all {MFC2027_DEPARTURES.length} departures +
            </button>
          ) : null}

          {showAll ? (
            <button
              type="button"
              className="mfc2027-dep-expand"
              onClick={() => setShowAll(false)}
              aria-expanded={true}
            >
              Show fewer dates
            </button>
          ) : null}

          <Mfc2027CtaLink
            variant="prominent"
            className="mfc2027-dep-actions__cta"
            ctaLocation="reasons"
            ariaLabel="Get the full programme"
          >
            {MFC2027_CTA_GET_FULL_PROGRAMME}
          </Mfc2027CtaLink>
        </div>
      </div>
    </section>
  )
}
