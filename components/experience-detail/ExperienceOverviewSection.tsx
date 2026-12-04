import type { ExperienceDetailOverview, ExperienceDetailOverviewBlock } from './types'
import { ExperienceAtAGlanceIndex } from './ExperienceAtAGlanceIndex'
import { ExperienceCallout } from './ExperienceCallout'
import { ExperienceMedia } from './ExperienceMedia'
import { ExperienceDetailContentBlocks } from './ExperienceDetailContentBlocks'
import { ExperienceDetailPhoto, experienceDetailPhotoBrief } from './ExperienceDetailPhoto'
import { DETAIL_SIZES_PANEL } from './detailImageSizes'

/**
 * Overview chapter (“Chapter 0”): same split-screen language as day sections.
 * Left panel = section identity; right panel = editorial narrative or At a glance index.
 */
export function ExperienceOverviewSection({ overview }: { overview: ExperienceDetailOverview }) {
  const heroBrief = experienceDetailPhotoBrief(overview.heroImage)
  const glance = overview.glanceIndex?.length ? overview.glanceIndex : null
  const chapterTitle = overview.chapterTitle?.trim() || ''
  const usesChapterHierarchy = Boolean(chapterTitle)
  const panelTitle = overview.eyebrow?.trim() || 'Overview'
  const panelSubtitle = overview.durationLabel?.trim() || ''
  const accessibleHeading = chapterTitle || overview.title || panelTitle

  return (
    <section
      className={`xed-day xed-overview${glance ? ' xed-overview--glance' : ''}`}
      id={overview.id}
      data-xed-day={overview.id}
      aria-labelledby={`${overview.id}-heading`}
    >
      <div className="experience-detail-shell xed-day-split">
        <aside className="xed-day-visual" aria-hidden="true">
          <div className="xed-day-visual-media">
            <ExperienceDetailPhoto
              image={overview.heroImage}
              role="detailPanel"
              sizes={DETAIL_SIZES_PANEL}
              decorative
              loading="eager"
            />
            <div className="xed-day-visual-overlay" />
            {heroBrief ? <p className="xed-day-visual-slot-label">{heroBrief}</p> : null}
          </div>
          <div className="xed-day-visual-copy">
            {usesChapterHierarchy || glance ? (
              <>
                <p className="xed-day-visual-title">{panelTitle}</p>
                {panelSubtitle ? (
                  <p className="xed-day-visual-intro">{panelSubtitle}</p>
                ) : overview.title && glance ? (
                  <p className="xed-day-visual-intro">{overview.title}</p>
                ) : null}
              </>
            ) : (
              <>
                <p className="xed-day-visual-eyebrow">{overview.eyebrow}</p>
                <p className="xed-day-visual-title">{overview.title}</p>
                {overview.durationLabel ? (
                  <p className="xed-day-visual-intro">{overview.durationLabel}</p>
                ) : null}
              </>
            )}
          </div>
        </aside>

        <div className="xed-day-content">
          <div className="day-content-inner">
            {glance ? (
              <>
                <h2 id={`${overview.id}-heading`} className="xed-sr-only">
                  {accessibleHeading}
                </h2>
                <ExperienceAtAGlanceIndex items={glance} />
              </>
            ) : (
              <>
                {usesChapterHierarchy ? (
                  <header className="xed-chapter-head">
                    <h2 id={`${overview.id}-heading`} className="xed-chapter-title">
                      {chapterTitle}
                    </h2>
                  </header>
                ) : (
                  <h2 id={`${overview.id}-heading`} className="xed-sr-only">
                    {accessibleHeading}
                  </h2>
                )}
                <div className="xed-day-activities">
                  {overview.blocks.map((block) => (
                    <OverviewBlock key={block.id} block={block} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function OverviewBlock({ block }: { block: ExperienceDetailOverviewBlock }) {
  const useBlocks = Boolean(block.contentBlocks?.length)

  const bodyParagraphs = useBlocks
    ? []
    : (block.body ?? '')
        .split(/\n\n+/)
        .map((p) => p.trim())
        .filter(Boolean)

  const callouts = useBlocks
    ? []
    : block.callouts?.length
      ? block.callouts
      : block.callout
        ? [block.callout]
        : []

  const eyebrow = block.eyebrow?.trim()
  const title = block.title?.trim()

  return (
    <article className="xed-activity xed-activity--static xed-activity--tone-default" id={block.id}>
      {eyebrow || title ? (
        <header className="xed-activity-head">
          {eyebrow ? <p className="xed-activity-kind">{eyebrow}</p> : null}
          {title ? (
            block.href ? (
              <h3 className="xed-activity-title">
                <a href={block.href} className="xed-activity-title-link">
                  {title}
                </a>
              </h3>
            ) : (
              <h3 className="xed-activity-title">{title}</h3>
            )
          ) : null}
        </header>
      ) : null}

      {useBlocks ? (
        <ExperienceDetailContentBlocks blocks={block.contentBlocks!} />
      ) : (
        <>
          {bodyParagraphs.map((paragraph, i) => (
            <p key={i} className="xed-activity-body">
              {paragraph}
            </p>
          ))}

          {block.media ? <ExperienceMedia media={block.media} /> : null}

          {callouts.map((callout, i) => (
            <ExperienceCallout key={`${callout.variant}-${i}`} callout={callout} />
          ))}
        </>
      )}
    </article>
  )
}
