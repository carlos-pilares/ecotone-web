import type { ExperienceDetailInclusionItem, ExperienceDetailInclusions } from './types'

function IncCheckIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polyline
        points="20 6 9 17 4 12"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IncMinusIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <line
        x1="5"
        y1="12"
        x2="19"
        y2="12"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function InclusionRow({
  item,
  variant,
}: {
  item: ExperienceDetailInclusionItem
  variant: 'included' | 'excluded'
}) {
  return (
    <li className={`xed-inc-item xed-inc-item--${variant}`}>
      <span className={`xed-inc-icon xed-inc-icon--${variant}`} aria-hidden="true">
        {variant === 'included' ? <IncCheckIcon /> : <IncMinusIcon />}
      </span>
      <div className="xed-inc-copy">
        <p className="xed-inc-title">{item.title}</p>
        {item.description.trim() ? (
          <p className="xed-inc-desc">{item.description}</p>
        ) : null}
      </div>
    </li>
  )
}

/**
 * Full-width inclusions / exclusions for Experience Detail.
 *
 * Reuses the two-column + check/cross icon pattern from ExperienceIncludesSoqtapata,
 * adapted for detail pages: title + description items, no sticky image, no coloured
 * column cards (scoped styles under .xed-root only).
 */
export function ExperienceDetailInclusions({
  id,
  data,
}: {
  id: string
  data: ExperienceDetailInclusions
}) {
  const includedTitle = data.includedTitle?.trim() || 'Included'
  const excludedTitle = data.excludedTitle?.trim() || 'Not included'

  return (
    <section
      className="xed-day xed-practical xed-inclusions"
      id={id}
      data-xed-day={id}
      aria-labelledby={`${id}-heading`}
    >
      <div className="experience-detail-shell xed-inclusions-shell">
        <header className="xed-inclusions-head">
          <h2 id={`${id}-heading`} className="xed-inclusions-heading">
            {data.title}
          </h2>
          {data.lead?.trim() ? <p className="xed-inclusions-lead">{data.lead}</p> : null}
        </header>

        <div className="xed-inclusions-grid">
          <div className="xed-inclusions-col">
            <h3 className="xed-inclusions-col-title">{includedTitle}</h3>
            <ul className="xed-inc-list">
              {data.included.map((item) => (
                <InclusionRow key={item.id} item={item} variant="included" />
              ))}
            </ul>
          </div>

          <div className="xed-inclusions-col">
            <h3 className="xed-inclusions-col-title">{excludedTitle}</h3>
            <ul className="xed-inc-list">
              {data.excluded.map((item) => (
                <InclusionRow key={item.id} item={item} variant="excluded" />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
