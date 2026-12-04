'use client'

import { useMemo } from 'react'

import { AssetReviewProvider } from './AssetReviewContext'
import type { ExperienceDetailDocument } from './types'
import { useActiveDayId } from './ExperienceDayNav'
import { ExperienceDaySection } from './ExperienceDaySection'
import {
  ExperienceDetailIntro,
  type ExperienceDetailBrandLogo,
} from './ExperienceDetailIntro'
import { ExperienceDetailStickyNav } from './ExperienceDetailStickyNav'
import { ExperienceOverviewSection } from './ExperienceOverviewSection'

export function ExperienceDetailView({
  doc,
  brandLogo,
  assetReview = false,
}: {
  doc: ExperienceDetailDocument
  brandLogo: ExperienceDetailBrandLogo
  assetReview?: boolean
}) {
  const sectionIds = useMemo(
    () => [
      ...(doc.overview ? [doc.overview.id] : []),
      ...(doc.atAGlance ? [doc.atAGlance.id] : []),
      ...doc.days.map((d) => d.id),
    ],
    [doc.overview, doc.atAGlance, doc.days],
  )
  const activeSectionId = useActiveDayId(
    sectionIds,
    doc.overview?.id ?? doc.days[0]?.id ?? 'overview',
  )

  return (
    <AssetReviewProvider enabled={assetReview}>
      <div className={`xed-root${assetReview ? ' xed-root--asset-review' : ''}`}>
        <ExperienceDetailIntro doc={doc} brandLogo={brandLogo} />
        <ExperienceDetailStickyNav doc={doc} activeSectionId={activeSectionId} />
        <div className="xed-itinerary" id="itinerary">
          <div className="xed-days">
            {doc.overview ? <ExperienceOverviewSection overview={doc.overview} /> : null}
            {doc.atAGlance ? (
              <ExperienceOverviewSection overview={doc.atAGlance} />
            ) : null}
            {doc.days.map((day, index) => (
              <ExperienceDaySection
                key={day.id}
                day={day}
                priority={!doc.overview && !doc.atAGlance && index === 0}
              />
            ))}
          </div>
        </div>
      </div>
    </AssetReviewProvider>
  )
}
