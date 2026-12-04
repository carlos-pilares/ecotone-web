import type { ExperienceDetailPracticalInfo } from './types'
import { ExperienceCallout } from './ExperienceCallout'

/**
 * Full-width practical information (“Before you apply”).
 * Compact grouped body copy — no sticky image, no decorative card grid.
 */
export function ExperienceDetailPracticalInfoSection({
  id,
  data,
}: {
  id: string
  data: ExperienceDetailPracticalInfo
}) {
  return (
    <section
      className="xed-day xed-practical"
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
        </header>

        <div className="xed-practical-groups">
          {data.groups.map((group) => {
            const paragraphs = group.body
              .split(/\n\n+/)
              .map((p) => p.trim())
              .filter(Boolean)
            return (
              <article key={group.id} className="xed-practical-group" id={group.id}>
                <h3 className="xed-practical-group-title">{group.title}</h3>
                <div className="xed-practical-group-body">
                  {paragraphs.map((p, i) => (
                    <p key={`${group.id}-p-${i}`}>{p}</p>
                  ))}
                </div>
                {group.callouts?.length ? (
                  <div className="xed-practical-group-notes">
                    {group.callouts.map((callout, i) => (
                      <ExperienceCallout key={`${group.id}-note-${i}`} callout={callout} />
                    ))}
                  </div>
                ) : null}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
