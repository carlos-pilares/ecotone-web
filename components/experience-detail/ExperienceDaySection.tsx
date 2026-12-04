import type { ExperienceDetailDay, ExperienceDetailOverviewBlock } from './types'
import {
  experienceDetailChapterTitle,
  experienceDetailPanelSubtitle,
  experienceDetailPanelTitle,
  experienceDetailSectionEyebrow,
  experienceDetailSectionHeading,
  experienceDetailUsesChapterHierarchy,
} from './types'
import { ExperienceCallout } from './ExperienceCallout'
import { ExperienceDetailActivity } from './ExperienceDetailActivity'
import { ExperienceDetailContentBlocks } from './ExperienceDetailContentBlocks'
import { ExperienceDetailAccommodationSection } from './ExperienceDetailAccommodation'
import { ExperienceDetailDatesPricingSection } from './ExperienceDetailDatesPricing'
import { ExperienceDetailInclusions } from './ExperienceDetailInclusions'
import { ExperienceDetailPracticalInfoSection } from './ExperienceDetailPracticalInfo'
import { ExperienceDetailTermsSection } from './ExperienceDetailTerms'
import { ExperienceMedia } from './ExperienceMedia'
import { ExperienceProgrammeMapBasemap } from './ExperienceProgrammeMapBasemap'
import { ExperienceProgrammeMapLegend } from './ExperienceProgrammeMap'
import { ExperienceDetailPhoto, experienceDetailPhotoBrief } from './ExperienceDetailPhoto'
import { DETAIL_SIZES_PANEL } from './detailImageSizes'

/**
 * One itinerary section: sticky left visual + scrolling right editorial column.
 * Supports classic Day N, day ranges, non-day chapters, and programme map
 * (geographic basemap as the left visual instead of a photograph).
 * Practical/commercial sections render full-width (no sticky image).
 */
export function ExperienceDaySection({
  day,
  priority = false,
}: {
  day: ExperienceDetailDay
  /** Eager-load hero when this is the first visual section after Overview. */
  priority?: boolean
}) {
  if (day.accommodation) {
    return <ExperienceDetailAccommodationSection id={day.id} data={day.accommodation} />
  }
  if (day.inclusions) {
    return <ExperienceDetailInclusions id={day.id} data={day.inclusions} />
  }
  if (day.practicalInfo) {
    return <ExperienceDetailPracticalInfoSection id={day.id} data={day.practicalInfo} />
  }
  if (day.datesPricing) {
    return <ExperienceDetailDatesPricingSection id={day.id} data={day.datesPricing} />
  }
  if (day.terms) {
    return <ExperienceDetailTermsSection id={day.id} data={day.terms} />
  }

  const isProgrammeMap = Boolean(day.programmeMap)
  const heroImage = day.heroImage ?? { src: '', alt: day.title }
  const heroBrief = experienceDetailPhotoBrief(heroImage)
  const usesChapterHierarchy = experienceDetailUsesChapterHierarchy(day)
  const panelTitle = experienceDetailPanelTitle(day)
  const panelSubtitle = experienceDetailPanelSubtitle(day)
  const chapterTitle = experienceDetailChapterTitle(day)
  const legacyEyebrow = experienceDetailSectionEyebrow(day)
  const heading = isProgrammeMap
    ? day.programmeMap!.title?.trim() || day.title
    : experienceDetailSectionHeading(day)
  const mapLead = day.programmeMap?.lead?.trim() || ''
  const mapTitle =
    day.programmeMap?.mapTitle?.trim() || day.programmeMap?.title?.trim() || day.title
  const eager = priority || day.dayNumber === 1

  return (
    <section
      className={['xed-day', isProgrammeMap ? 'xed-day--programme-map' : '']
        .filter(Boolean)
        .join(' ')}
      id={day.id}
      data-xed-day={day.id}
      aria-labelledby={`${day.id}-heading`}
    >
      <div className="experience-detail-shell xed-day-split">
        <aside
          className={[
            'xed-day-visual',
            isProgrammeMap ? 'xed-day-visual--map' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-hidden={isProgrammeMap ? undefined : true}
        >
          <div className="xed-day-visual-media">
            {isProgrammeMap && day.programmeMap ? (
              <ExperienceProgrammeMapBasemap
                locations={day.programmeMap.locations}
                mapTitle={mapTitle}
              />
            ) : (
              <>
                <ExperienceDetailPhoto
                  image={heroImage}
                  role="detailPanel"
                  sizes={DETAIL_SIZES_PANEL}
                  decorative
                  loading={eager ? 'eager' : 'lazy'}
                />
                <div className="xed-day-visual-overlay" />
                {heroBrief ? <p className="xed-day-visual-slot-label">{heroBrief}</p> : null}
              </>
            )}
          </div>

          {!isProgrammeMap ? (
            <>
              <div className="xed-day-visual-copy">
                {usesChapterHierarchy ? (
                  <>
                    <p className="xed-day-visual-title">{panelTitle}</p>
                    {panelSubtitle ? (
                      <p className="xed-day-visual-intro">{panelSubtitle}</p>
                    ) : null}
                  </>
                ) : (
                  <>
                    {legacyEyebrow ? (
                      <p className="xed-day-visual-eyebrow">{legacyEyebrow}</p>
                    ) : null}
                    <p className="xed-day-visual-title">{day.title}</p>
                    {day.intro ? <p className="xed-day-visual-intro">{day.intro}</p> : null}
                  </>
                )}
              </div>
              {day.atmosphereNote ? (
                <p className="xed-day-visual-note">
                  <svg
                    className="xed-day-visual-note-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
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
            </>
          ) : null}
        </aside>

        <div className="xed-day-content">
          <div className="day-content-inner">
            {isProgrammeMap && day.programmeMap ? (
              <>
                <header className="xed-day-map-head">
                  <h2 id={`${day.id}-heading`} className="xed-day-map-heading">
                    {heading}
                  </h2>
                  {mapLead ? <p className="xed-day-map-lead">{mapLead}</p> : null}
                </header>
                <ExperienceProgrammeMapLegend locations={day.programmeMap.locations} />
              </>
            ) : (
              <>
                {usesChapterHierarchy && chapterTitle ? (
                  <header className="xed-chapter-head">
                    <h2 id={`${day.id}-heading`} className="xed-chapter-title">
                      {chapterTitle}
                    </h2>
                  </header>
                ) : (
                  <h2 id={`${day.id}-heading`} className="xed-sr-only">
                    {heading}
                  </h2>
                )}
                <div className="xed-day-activities">
                  {day.activities.map((activity) => (
                    <ExperienceDetailActivity key={activity.id} activity={activity} />
                  ))}
                  {(day.blocks ?? []).map((block) => (
                    <SectionEditorialBlock key={block.id} block={block} />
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

/** Same editorial rhythm as Overview blocks — reused for chapter/practical sections. */
function SectionEditorialBlock({ block }: { block: ExperienceDetailOverviewBlock }) {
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

  const blockEyebrow = block.eyebrow?.trim()
  const title = block.title?.trim()

  return (
    <article className="xed-activity xed-activity--static xed-activity--tone-default" id={block.id}>
      {blockEyebrow || title ? (
        <header className="xed-activity-head">
          {blockEyebrow ? <p className="xed-activity-kind">{blockEyebrow}</p> : null}
          {title ? <h3 className="xed-activity-title">{title}</h3> : null}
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
