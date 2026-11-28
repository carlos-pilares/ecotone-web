import { ExperienceItineraryDayByDay } from '@/components/experience/ExperienceItineraryDayByDay'

import type { ExperienceItineraryPreviewData } from './types'

type ExperienceItineraryPreviewProps = {
  data: ExperienceItineraryPreviewData
  /**
   * Section anchor id. Use `itinerary` on full-page demos so sticky nav
   * and production accordion CSS continue to target this block.
   */
  sectionId?: string
}

/**
 * Prototype experience-page itinerary summary:
 * new editorial intro + existing day accordion + optional detail CTA.
 */
export function ExperienceItineraryPreview({
  data,
  sectionId = 'itinerary-preview',
}: ExperienceItineraryPreviewProps) {
  const accordionNeedsNestedItineraryId = sectionId !== 'itinerary'

  return (
    <section className="eip" id={sectionId} aria-labelledby="eip-heading">
      <div className="eip-intro">
        {data.introImage ? (
          <div className="eip-intro-media" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={data.introImage.src} alt="" loading="eager" decoding="async" />
            <div className="eip-intro-overlay" />
          </div>
        ) : null}
        <div className="eip-intro-inner">
          <p className="eip-eyebrow">{data.eyebrow}</p>
          <h2 className="eip-title" id="eip-heading">
            {data.title}
          </h2>
          <p className="eip-lead">{data.lead}</p>
        </div>
      </div>

      <div className="eip-body">
        {/* Nested `#itinerary` only when the section itself is not already that anchor. */}
        <div id={accordionNeedsNestedItineraryId ? 'itinerary' : undefined}>
          <ExperienceItineraryDayByDay days={data.days} />
        </div>

        <div className="eip-footer">
          <div className="eip-footer-actions">
            <a className="btn btn-primary eip-primary-cta" href={data.primaryCta.href}>
              {data.primaryCta.label}
            </a>
            {data.secondaryCta ? (
              <div className="eip-secondary">
                {data.secondaryCta.prompt ? (
                  <p className="eip-secondary-prompt">{data.secondaryCta.prompt}</p>
                ) : null}
                <a className="eip-secondary-link" href={data.secondaryCta.href}>
                  {data.secondaryCta.label}
                </a>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
