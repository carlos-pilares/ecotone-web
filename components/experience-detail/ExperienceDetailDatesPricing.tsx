'use client'

import { useId, useMemo, useState } from 'react'

import type { ExperienceDetailDatesPricing } from './types'

const DEFAULT_VISIBLE_DEPARTURES = 4

function CalendarIcon() {
  return (
    <svg
      className="xed-dates-duration-icon"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </svg>
  )
}

/**
 * Commercial dates & pricing: pricing panel + departure schedule + optional add-ons.
 * Departures are informational — no selection or availability claims.
 */
export function ExperienceDetailDatesPricingSection({
  id,
  data,
}: {
  id: string
  data: ExperienceDetailDatesPricing
}) {
  const arrivalHeading = data.arrivalColumnLabel?.trim() || 'Arrival'
  const endHeading = data.endColumnLabel?.trim() || 'End of programme'
  const totalDepartures = data.departures.length
  const previewCount = Math.min(DEFAULT_VISIBLE_DEPARTURES, totalDepartures)
  const canToggle = totalDepartures > previewCount
  const [expanded, setExpanded] = useState(false)
  const tableId = useId()

  const visibleDepartures = useMemo(() => {
    if (!canToggle || expanded) return data.departures
    return data.departures.slice(0, previewCount)
  }, [canToggle, data.departures, expanded, previewCount])

  const addOns = data.addOns ?? []
  const priceSub =
    data.priceSubLabel?.trim() ||
    (data.priceMode === 'from' ? 'From per participant' : 'Total price per participant')
  const scheduleNote =
    data.scheduleNote?.trim() ||
    data.bookingNote?.trim() ||
    'Scheduled dates are subject to availability.'
  const providerNote =
    data.bookingProviderNote?.trim() || 'Booking and payment through WeTravel.'

  return (
    <section
      className="xed-day xed-practical xed-dates-pricing"
      id={id}
      data-xed-day={id}
      aria-labelledby={`${id}-heading`}
    >
      {(data.legacyAnchors ?? []).map((anchor) => (
        <span key={anchor} id={anchor} className="xed-legacy-anchor" aria-hidden="true" />
      ))}

      <div className="experience-detail-shell xed-practical-shell">
        <header className="xed-practical-head">
          <h2 id={`${id}-heading`} className="xed-practical-heading">
            {data.title}
          </h2>
          {data.lead?.trim() ? <p className="xed-practical-lead">{data.lead}</p> : null}
        </header>

        <div className="xed-dates-layout">
          <div className="xed-dates-upper">
            <div className="xed-dates-panel">
              {data.programmeLabel?.trim() ? (
                <p className="xed-dates-panel-eyebrow">{data.programmeLabel}</p>
              ) : null}
              <p className="xed-dates-panel-price">{data.price}</p>
              <p className="xed-dates-panel-price-sub">{priceSub}</p>
              <p className="xed-dates-panel-duration">
                <CalendarIcon />
                <span>{data.duration}</span>
              </p>

              <div className="xed-dates-panel-divider" aria-hidden="true" />

              <p className="xed-dates-panel-deposit-label">
                {data.depositLabel?.trim() || 'Reserve with an initial deposit'}
              </p>
              <p className="xed-dates-panel-deposit">{data.deposit}</p>
              {data.depositNote?.trim() ? (
                <p className="xed-dates-panel-deposit-note">{data.depositNote}</p>
              ) : null}

              <a
                href={data.bookingHref}
                className="btn btn-primary xed-dates-panel-cta"
                target="_blank"
                rel="noopener noreferrer"
              >
                {data.bookingLabel}
              </a>
              <p className="xed-dates-panel-provider">{providerNote}</p>
            </div>

            <div className="xed-dates-schedule">
              <h3 className="xed-dates-schedule-heading">
                {data.departuresHeading?.trim() || '2027 departures'}
              </h3>
              {data.departuresIntro?.trim() ? (
                <p className="xed-dates-schedule-intro">{data.departuresIntro}</p>
              ) : null}

              <table id={tableId} className="xed-dates-table">
                <caption className="xed-sr-only">
                  Scheduled departure dates: arrival and end of programme
                </caption>
                <thead>
                  <tr>
                    <th scope="col">{arrivalHeading}</th>
                    <th scope="col">{endHeading}</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleDepartures.map((dep) => (
                    <tr key={dep.id}>
                      <td>{dep.arrival}</td>
                      <td>{dep.end}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {canToggle ? (
                <button
                  type="button"
                  className="xed-dates-toggle"
                  aria-expanded={expanded}
                  aria-controls={tableId}
                  onClick={() => setExpanded((prev) => !prev)}
                >
                  {expanded
                    ? 'Show fewer departures'
                    : `View all ${totalDepartures} departures`}
                  <svg
                    className={[
                      'xed-dates-toggle-chevron',
                      expanded ? 'is-open' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
              ) : null}

              {scheduleNote ? (
                <p className="xed-dates-schedule-note">{scheduleNote}</p>
              ) : null}
            </div>
          </div>

          {addOns.length > 0 ? (
            <div className="xed-dates-addons">
              <h3 className="xed-dates-addons-heading">Optional add-ons</h3>
              <ul className="xed-dates-addon-grid">
                {addOns.map((addon) => (
                  <li key={addon.id} className="xed-dates-addon">
                    <div className="xed-dates-addon-top">
                      <span className="xed-dates-addon-title">{addon.title}</span>
                      {addon.price?.trim() ? (
                        <span className="xed-dates-addon-price">{addon.price}</span>
                      ) : null}
                    </div>
                    <p className="xed-dates-addon-desc">{addon.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
