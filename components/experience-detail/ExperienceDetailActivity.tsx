import type { ExperienceDetailActivity } from './types'
import { ExperienceCallout } from './ExperienceCallout'
import { ExperienceMedia } from './ExperienceMedia'
import { ExperienceDetailContentBlocks } from './ExperienceDetailContentBlocks'

/**
 * Resolve subsection eyebrow:
 * authored value wins; else Static / Movement defaults; editorial has no default.
 */
function resolveActivityEyebrow(activity: ExperienceDetailActivity): string | null {
  const custom = activity.customEyebrow?.trim()
  if (custom) return custom
  if (activity.kind === 'static') return 'Static'
  if (activity.kind === 'transfer') return 'Movement'
  return null
}

/**
 * Activity subsections — optional eyebrow + Static/Movement metadata + ordered content.
 * Icons deferred; structure and labels carry the semantics.
 */
export function ExperienceDetailActivity({ activity }: { activity: ExperienceDetailActivity }) {
  const isTransfer = activity.kind === 'transfer'
  const isEditorial = activity.kind === 'editorial'
  const tone = activity.tone || (isTransfer ? 'heroic' : 'default')
  const kindLabel = resolveActivityEyebrow(activity)

  const useBlocks = Boolean(activity.contentBlocks?.length)

  const bodyParagraphs = useBlocks
    ? []
    : (activity.body ?? '')
        .split(/\n\n+/)
        .map((p) => p.trim())
        .filter(Boolean)

  const callouts = useBlocks
    ? []
    : activity.callouts?.length
      ? activity.callouts
      : activity.callout
        ? [activity.callout]
        : []

  return (
    <article
      className={`xed-activity xed-activity--${activity.kind} xed-activity--tone-${tone}`}
      id={activity.id}
    >
      <header className="xed-activity-head">
        {kindLabel ? <p className="xed-activity-kind">{kindLabel}</p> : null}
        <h3 className="xed-activity-title">{activity.title}</h3>

        {isTransfer ? (
          <MovementMeta activity={activity} />
        ) : isEditorial ? null : (
          <StaticMeta activity={activity} />
        )}
      </header>

      {useBlocks ? (
        <ExperienceDetailContentBlocks blocks={activity.contentBlocks!} />
      ) : (
        <>
          {bodyParagraphs.map((paragraph, i) => (
            <p key={i} className="xed-activity-body">
              {paragraph}
            </p>
          ))}

          {activity.media ? <ExperienceMedia media={activity.media} /> : null}

          {callouts.map((callout, i) => (
            <ExperienceCallout key={`${callout.variant}-${i}`} callout={callout} />
          ))}
        </>
      )}
    </article>
  )
}

function MovementMeta({ activity }: { activity: ExperienceDetailActivity }) {
  const departure = activity.departure
  const arrival = activity.arrival
  if (!departure?.label && !arrival?.label) return null

  return (
    <div className="xed-activity-meta xed-activity-meta--movement">
      <div
        className="xed-route-block"
        aria-label={`From ${departure?.label ?? ''} to ${arrival?.label ?? ''}`}
      >
        <div className="xed-route-end">
          <p className="xed-route-end-label">Departure</p>
          {departure?.label ? <p className="xed-route-end-place">{departure.label}</p> : null}
          {departure?.time ? <p className="xed-route-end-time">{departure.time}</p> : null}
        </div>

        <span className="xed-route-arrow" aria-hidden="true">
          →
        </span>

        <div className="xed-route-end">
          <p className="xed-route-end-label">Arrival</p>
          {arrival?.label ? <p className="xed-route-end-place">{arrival.label}</p> : null}
          {arrival?.time ? <p className="xed-route-end-time">{arrival.time}</p> : null}
        </div>
      </div>

      {activity.duration || activity.transportMode ? (
        <ul className="xed-activity-secondary">
          {activity.duration ? (
            <li>
              <span className="xed-activity-secondary-label">Duration</span>
              <span className="xed-activity-secondary-value">{activity.duration}</span>
            </li>
          ) : null}
          {activity.transportMode ? (
            <li>
              <span className="xed-activity-secondary-label">Transport</span>
              <span className="xed-activity-secondary-value">{activity.transportMode}</span>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  )
}

function StaticMeta({ activity }: { activity: ExperienceDetailActivity }) {
  if (!activity.location && !activity.startTime && !activity.duration) return null

  return (
    <div className="xed-activity-meta xed-activity-meta--static">
      {activity.location ? (
        <div className="xed-static-location">
          <p className="xed-static-location-label">Location</p>
          <p className="xed-static-location-value">{activity.location}</p>
        </div>
      ) : null}

      {activity.startTime || activity.duration ? (
        <div className="xed-static-timing">
          {activity.startTime ? (
            <div className="xed-static-timing-item">
              <p className="xed-static-timing-label">Start</p>
              <p className="xed-static-timing-value">{activity.startTime}</p>
            </div>
          ) : null}
          {activity.duration ? (
            <div className="xed-static-timing-item">
              <p className="xed-static-timing-label">Duration</p>
              <p className="xed-static-timing-value">{activity.duration}</p>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
