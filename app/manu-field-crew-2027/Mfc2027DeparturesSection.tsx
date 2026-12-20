'use client'

import { useState } from 'react'

import { Mfc2027CtaLink } from './Mfc2027CtaLink'
import {
  getMfc2027FeaturedDepartures,
  getMfc2027RemainingDepartures,
  MFC2027_CTA_GET_FULL_PROGRAMME,
  MFC2027_DEPARTURES,
  MFC2027_DURATION_LABEL,
  MFC2027_PRICE_DISPLAY,
  type Mfc2027Departure,
} from './mfc2027-campaign'

function DepartureCard({ departure }: { departure: Mfc2027Departure }) {
  const startShort = departure.startDate.replace(/ 2027$/, '')
  const endShort = departure.endDate.replace(/ 2027$/, '').replace(/ 2028$/, ' 2028')
  return (
    <li className="mfc2027-dep-card">
      <span className="mfc2027-dep-card__dates">
        {startShort} – {endShort}
      </span>
      <span className="mfc2027-dep-card__meta">4-week programme</span>
    </li>
  )
}

export function Mfc2027DeparturesSection() {
  const [showAll, setShowAll] = useState(false)
  const featured = getMfc2027FeaturedDepartures()
  const remaining = getMfc2027RemainingDepartures()
  const visible = showAll ? [...featured, ...remaining] : featured

  return (
    <>
      <section className="mfc2027-metric-strip" aria-label="Programme duration and price">
        <div className="mfc2027-container">
          <ul className="mfc2027-metric-strip__list">
            <li>
              <span className="mfc2027-metric-strip__value">{MFC2027_DURATION_LABEL}</span>
              <span className="mfc2027-metric-strip__label">Experience</span>
            </li>
            <li>
              <span className="mfc2027-metric-strip__value">33 days</span>
              <span className="mfc2027-metric-strip__label">Programme duration</span>
            </li>
            <li>
              <span className="mfc2027-metric-strip__value">32 nights</span>
              <span className="mfc2027-metric-strip__label">Accommodation</span>
            </li>
            <li>
              <span className="mfc2027-metric-strip__value">{MFC2027_PRICE_DISPLAY}</span>
              <span className="mfc2027-metric-strip__label">From · per person</span>
            </li>
          </ul>
        </div>
      </section>

      <section id="departures-2027" className="mfc2027-section mfc2027-anchor">
        <div className="mfc2027-container">
          <div className="mfc2027-section-head">
            <p className="mfc2027-eyebrow">Plan your adventure</p>
            <h2 className="mfc2027-section-title">Find your 2027 departure.</h2>
            <p className="mfc2027-section-lede">
              Fixed departures throughout 2027. Find the dates that work for you.
            </p>
          </div>

          <ul className="mfc2027-dep-grid" aria-label="2027 departures">
            {visible.map((departure) => (
              <DepartureCard key={departure.key} departure={departure} />
            ))}
          </ul>

          <div className="mfc2027-dep-actions">
            {!showAll && remaining.length > 0 ? (
              <button
                type="button"
                className="mfc2027-text-link"
                onClick={() => setShowAll(true)}
                aria-expanded={false}
              >
                View all {MFC2027_DEPARTURES.length} departures
              </button>
            ) : null}

            {showAll ? (
              <button
                type="button"
                className="mfc2027-text-link"
                onClick={() => setShowAll(false)}
                aria-expanded={true}
              >
                Show fewer dates
              </button>
            ) : null}

            <Mfc2027CtaLink
              variant="prominent"
              ctaLocation="reasons"
              ariaLabel="Get the full programme"
            >
              {MFC2027_CTA_GET_FULL_PROGRAMME}
            </Mfc2027CtaLink>
          </div>
        </div>
      </section>
    </>
  )
}
