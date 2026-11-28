import type { ExperienceDetailDay } from './types'
import { ExperienceDetailActivity } from './ExperienceDetailActivity'
import { ExperienceDetailPhoto, experienceDetailPhotoBrief } from './ExperienceDetailPhoto'
import { DETAIL_SIZES_PANEL } from './detailImageSizes'

/**
 * One day chapter: sticky left day image + scrolling right editorial column.
 * Day identity lives only in the left panel; right column starts with activities.
 */
export function ExperienceDaySection({ day }: { day: ExperienceDetailDay }) {
  const heroBrief = experienceDetailPhotoBrief(day.heroImage)

  return (
    <section
      className="xed-day"
      id={day.id}
      data-xed-day={day.id}
      aria-labelledby={`${day.id}-heading`}
    >
      <div className="experience-detail-shell xed-day-split">
        <aside className="xed-day-visual" aria-hidden="true">
          <div className="xed-day-visual-media">
            <ExperienceDetailPhoto
              image={day.heroImage}
              role="detailPanel"
              sizes={DETAIL_SIZES_PANEL}
              decorative
              loading={day.dayNumber === 1 ? 'eager' : 'lazy'}
            />
            <div className="xed-day-visual-overlay" />
            {heroBrief ? <p className="xed-day-visual-slot-label">{heroBrief}</p> : null}
          </div>
          <div className="xed-day-visual-copy">
            <p className="xed-day-visual-eyebrow">Day {day.dayNumber}</p>
            <p className="xed-day-visual-title">{day.title}</p>
            {day.intro ? <p className="xed-day-visual-intro">{day.intro}</p> : null}
          </div>
          {day.atmosphereNote ? (
            <p className="xed-day-visual-note">
              <svg className="xed-day-visual-note-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M5 19c8-1 12-6 14-14-8 1-13 5-14 14Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 15c2-2 5-4 9-5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <span>{day.atmosphereNote}</span>
            </p>
          ) : null}
        </aside>

        <div className="xed-day-content">
          <div className="day-content-inner">
            <h2 id={`${day.id}-heading`} className="xed-sr-only">
              Day {day.dayNumber}: {day.title}
            </h2>

            <div className="xed-day-activities">
              {day.activities.map((activity) => (
                <ExperienceDetailActivity key={activity.id} activity={activity} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
