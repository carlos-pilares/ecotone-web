import type { ExperienceDetailCallout } from './types'

const VARIANT_LABEL: Record<ExperienceDetailCallout['variant'], string> = {
  tip: 'Tip',
  included: 'Included',
  info: 'Good to know',
  important: 'Important',
  warning: 'Warning',
  food: 'Food',
  lodge: 'Lodge',
  checkin: 'Check-in',
}

function NoteIcon({ variant }: { variant: ExperienceDetailCallout['variant'] }) {
  const common = {
    className: 'xed-note-icon',
    viewBox: '0 0 24 24',
    fill: 'none',
    'aria-hidden': true as const,
  }

  switch (variant) {
    case 'tip':
      return (
        <svg {...common}>
          <path
            d="M5 19c8-1 12-6 14-14-8 1-13 5-14 14Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M9 15c2-2 5-4 9-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'included':
      return (
        <svg {...common}>
          <path d="M8 4v7M6 4v4a2 2 0 0 0 4 0V4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8 11v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M16 4v6a2 2 0 0 0 2 2h0V4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M18 12v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'warning':
    case 'important':
      return (
        <svg {...common}>
          <path
            d="M12 4.5 20.5 19H3.5L12 4.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M12 10v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="12" cy="16.5" r="1" fill="currentColor" />
        </svg>
      )
    case 'food':
      return (
        <svg {...common}>
          <path
            d="M5 19c8-1 12-6 14-14-8 1-13 5-14 14Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M9 15c2-2 5-4 9-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 11v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="12" cy="8" r="1" fill="currentColor" />
        </svg>
      )
  }
}

/**
 * Soft contained note — tinted background, label + icon, no heavy border/shadow.
 */
export function ExperienceCallout({ callout }: { callout: ExperienceDetailCallout }) {
  const label = callout.title?.trim() || VARIANT_LABEL[callout.variant]
  return (
    <aside className={`xed-note xed-note--${callout.variant}`} role="note">
      <div className="xed-note-head">
        <NoteIcon variant={callout.variant} />
        <p className="xed-note-label">{label}</p>
      </div>
      <p className="xed-note-body">{callout.body}</p>
    </aside>
  )
}
