import { Fragment } from 'react'

import type {
  ExperienceDetailAccommodation,
  ExperienceDetailStayGroup,
  ExperienceDetailStayOption,
} from './types'
import { ExperienceDetailPhoto } from './ExperienceDetailPhoto'
import { isExperienceDetailPlaceholderImage } from './mediaUtils'
import { DETAIL_SIZES_PANEL } from './detailImageSizes'

/**
 * Full-width “Where you'll stay” — reuses lodge-card visual language without a sticky left image.
 * Supports primary prominence, alternative options within one stay, and inline stays without lodge pages.
 * Placeholder media uses a clean neutral fallback; asset-review mode still exposes slot IDs.
 */
export function ExperienceDetailAccommodationSection({
  id,
  data,
}: {
  id: string
  data: ExperienceDetailAccommodation
}) {
  return (
    <section
      className="xed-day xed-practical xed-accommodation"
      id={id}
      data-xed-day={id}
      aria-labelledby={`${id}-heading`}
    >
      <div className="experience-detail-shell xed-practical-shell">
        <header className="xed-practical-head">
          <h2 id={`${id}-heading`} className="xed-practical-heading">
            {data.title}
          </h2>
          {data.lead?.trim() ? <p className="xed-practical-lead">{data.lead}</p> : null}
          {data.totalNightsLabel?.trim() ? (
            <p className="xed-stay-total">{data.totalNightsLabel}</p>
          ) : null}
        </header>

        <div className="xed-stay-list">
          {data.stays.map((stay) => (
            <StayGroup key={stay.id} stay={stay} />
          ))}
        </div>
      </div>
    </section>
  )
}

function StayGroup({ stay }: { stay: ExperienceDetailStayGroup }) {
  const isPrimary = stay.prominence === 'primary'
  const isAlternativeSet = stay.options.length > 1
  const showGroupNights = isAlternativeSet && Boolean(stay.nightLabel?.trim())
  const groupTitle = stay.title?.trim().toLowerCase() ?? ''
  const groupHasAvailabilityNote = Boolean(stay.availabilityNote?.trim())

  return (
    <div
      className={[
        'xed-stay-group',
        isPrimary ? 'xed-stay-group--primary' : '',
        isAlternativeSet ? 'xed-stay-group--alternatives' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {(stay.title?.trim() || stay.availabilityNote?.trim() || showGroupNights) && (
        <div className="xed-stay-group-head">
          {stay.title?.trim() ? <h3 className="xed-stay-group-title">{stay.title}</h3> : null}
          {showGroupNights ? <p className="xed-stay-group-nights">{stay.nightLabel}</p> : null}
          {stay.availabilityNote?.trim() ? (
            <p className="xed-stay-group-note">{stay.availabilityNote}</p>
          ) : null}
        </div>
      )}

      <div className={isAlternativeSet ? 'xed-stay-options xed-stay-options--split' : 'xed-stay-options'}>
        {stay.options.map((option, index) => {
          const pill = option.pillText?.trim() ?? ''
          const hidePill =
            Boolean(pill) && Boolean(groupTitle) && groupTitle.includes(pill.toLowerCase())

          return (
            <Fragment key={option.id}>
              {isAlternativeSet && index > 0 ? (
                <p className="xed-stay-or" aria-hidden="true">
                  or
                </p>
              ) : null}
              <StayCard
                option={option}
                prominence={isPrimary && !isAlternativeSet ? 'primary' : 'standard'}
                hidePill={hidePill}
                hideAvailabilityChips={groupHasAvailabilityNote}
              />
            </Fragment>
          )
        })}
      </div>
    </div>
  )
}

function StayCard({
  option,
  prominence,
  hidePill,
  hideAvailabilityChips,
}: {
  option: ExperienceDetailStayOption
  prominence: 'primary' | 'standard'
  hidePill?: boolean
  hideAvailabilityChips?: boolean
}) {
  const ctaHref = option.ctaHref?.trim()
  const ctaLabel = option.ctaLabel?.trim() || 'View full lodge page'
  const nightBadge = option.nightBadge?.trim()
  const isPlaceholder = isExperienceDetailPlaceholderImage(option.image)
  const pillText = hidePill ? '' : option.pillText?.trim() || ''
  const chips = (option.chips ?? []).filter((chip) => {
    if (!hideAvailabilityChips) return true
    return !/subject to availability/i.test(chip)
  })
  // Group prominence pill with night badge; avoid a competing right-side badge on narrow titles.
  const showPillWithNights = Boolean(pillText && nightBadge)

  return (
    <div className="xed-stay-option">
      <article
        className={[
          'lodge-card',
          'xed-stay-card',
          prominence === 'primary' ? 'xed-stay-card--primary' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div
          className={`lodge-card-img xed-stay-card-img${
            isPlaceholder ? ' xed-stay-card-img--placeholder' : ''
          }`}
        >
          {isPlaceholder ? <div className="xed-stay-card-fallback" aria-hidden="true" /> : null}
          <ExperienceDetailPhoto
            image={option.image}
            role="detailPanel"
            sizes={DETAIL_SIZES_PANEL}
            decorative={isPlaceholder}
          />
        </div>
        <div className="lodge-card-body">
          <div>
            <div className="lodge-card-header">
              <div>
                {nightBadge || (pillText && showPillWithNights) ? (
                  <div className="xed-stay-badge-row">
                    {nightBadge ? <span className="lodge-night-badge">{nightBadge}</span> : null}
                    {showPillWithNights ? (
                      <span className="pill pill-amber xed-stay-pill-inline">{pillText}</span>
                    ) : null}
                  </div>
                ) : null}
                <div className="lodge-card-name">{option.name}</div>
              </div>
              {pillText && !showPillWithNights ? (
                <span className="pill pill-amber">{pillText}</span>
              ) : null}
            </div>
            <div className="lodge-card-meta">{option.meta}</div>
            {option.conditions?.trim() ? (
              <p className="xed-stay-conditions">{option.conditions}</p>
            ) : null}
          </div>
          <div>
            {chips.length > 0 ? (
              <div className="lodge-card-chips">
                {chips.map((chip) => (
                  <span className="lodge-chip" key={chip}>
                    {chip}
                  </span>
                ))}
              </div>
            ) : null}
            {ctaHref ? (
              <a href={ctaHref} className="lodge-card-cta">
                {ctaLabel}
                <svg width="13" height="13" viewBox="0 0 12 12" fill="none" stroke="var(--brown)" strokeWidth={2}>
                  <line x1="2" y1="6" x2="10" y2="6" />
                  <polyline points="7 3 10 6 7 9" />
                </svg>
              </a>
            ) : null}
          </div>
        </div>
      </article>
    </div>
  )
}
