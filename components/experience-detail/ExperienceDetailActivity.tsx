import type { ExperienceDetailActivity } from './types'
import { ExperienceCallout } from './ExperienceCallout'
import { ExperienceMedia } from './ExperienceMedia'
import { ExperienceDetailContentBlocks } from './ExperienceDetailContentBlocks'
import { LocationIcon } from './ExperienceDetailMetaIcons'

/**
 * Traveller-facing eyebrow only when authored.
 * Do not surface implementation kinds (Static / Movement) as visible labels —
 * underlying `kind` remains available to the reusable model and CSS.
 */
function resolveActivityEyebrow(activity: ExperienceDetailActivity): string | null {
  const custom = activity.customEyebrow?.trim()
  return custom || null
}

/** Display clock times without WeTravel “hs” suffix. */
function formatClockTime(raw: string): string {
  return raw.replace(/\s*hs\.?$/i, '').trim()
}

/**
 * Activity subsections — optional authored eyebrow + standardised metadata + content.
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
          <TransportMeta activity={activity} />
        ) : isEditorial ? null : (
          <ActivityMeta activity={activity} />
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

/**
 * Shared metadata system:
 * A general / D full-day — location + Time + Duration
 * B accommodation — location + Check-in/Check-out
 * Empty fields render nothing (no empty containers / inherited spacing).
 */
function ActivityMeta({ activity }: { activity: ExperienceDetailActivity }) {
  const location = activity.location?.trim()
  const startTime = activity.startTime?.trim()
  const duration = activity.duration?.trim()
  const checkInTime = activity.checkInTime?.trim()
  const checkOutTime = activity.checkOutTime?.trim()

  const isAccommodation = Boolean(checkInTime || checkOutTime)
  const hasLocation = Boolean(location)
  const hasTiming = !isAccommodation && Boolean(startTime || duration)
  const hasStay = isAccommodation

  if (!hasLocation && !hasTiming && !hasStay) return null

  return (
    <div className="xed-activity-meta xed-activity-meta--static">
      {hasLocation ? (
        <ul className="xed-activity-facts">
          <li className="xed-activity-fact">
            <LocationIcon />
            <span className="xed-activity-fact-value">{location}</span>
          </li>
        </ul>
      ) : null}

      {hasTiming ? (
        <ul className="xed-activity-kv">
          {startTime ? (
            <li className="xed-activity-kv-item">
              <span className="xed-activity-kv-label">Time</span>
              <span className="xed-activity-kv-value">{formatClockTime(startTime)}</span>
            </li>
          ) : null}
          {duration ? (
            <li className="xed-activity-kv-item">
              <span className="xed-activity-kv-label">Duration</span>
              <span className="xed-activity-kv-value">{duration}</span>
            </li>
          ) : null}
        </ul>
      ) : null}

      {hasStay ? (
        <ul className="xed-activity-kv">
          {checkInTime ? (
            <li className="xed-activity-kv-item">
              <span className="xed-activity-kv-label">Check-in</span>
              <span className="xed-activity-kv-value">{formatClockTime(checkInTime)}</span>
            </li>
          ) : null}
          {checkOutTime ? (
            <li className="xed-activity-kv-item">
              <span className="xed-activity-kv-label">Check-out</span>
              <span className="xed-activity-kv-value">{formatClockTime(checkOutTime)}</span>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  )
}

/**
 * C. Transport — Departure / Destination with restrained arrow.
 * Duration only when authored. Do not invent arrival times.
 */
function TransportMeta({ activity }: { activity: ExperienceDetailActivity }) {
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
          <p className="xed-meta-label xed-route-end-label">Departure</p>
          {departure?.label ? (
            <p className="xed-meta-value xed-route-end-place">{departure.label}</p>
          ) : null}
          {departure?.time ? (
            <p className="xed-meta-value xed-route-end-time">
              {formatClockTime(departure.time)}
            </p>
          ) : null}
        </div>

        <span className="xed-route-arrow" aria-hidden="true">
          →
        </span>

        <div className="xed-route-end">
          <p className="xed-meta-label xed-route-end-label">Destination</p>
          {arrival?.label ? (
            <p className="xed-meta-value xed-route-end-place">{arrival.label}</p>
          ) : null}
          {arrival?.time ? (
            <p className="xed-meta-value xed-route-end-time">
              {formatClockTime(arrival.time)}
            </p>
          ) : null}
        </div>
      </div>

      {activity.duration ? (
        <ul className="xed-activity-kv">
          <li className="xed-activity-kv-item">
            <span className="xed-activity-kv-label">Duration</span>
            <span className="xed-activity-kv-value">{activity.duration}</span>
          </li>
        </ul>
      ) : null}
    </div>
  )
}
