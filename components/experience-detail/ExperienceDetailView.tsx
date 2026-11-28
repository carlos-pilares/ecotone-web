'use client'

import { useMemo } from 'react'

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
}: {
  doc: ExperienceDetailDocument
  brandLogo: ExperienceDetailBrandLogo
}) {
  const sectionIds = useMemo(
    () => [...(doc.overview ? [doc.overview.id] : []), ...doc.days.map((d) => d.id)],
    [doc.overview, doc.days],
  )
  const activeSectionId = useActiveDayId(
    sectionIds,
    doc.overview?.id ?? doc.days[0]?.id ?? 'overview',
  )

  return (
    <div className="xed-root">
      <ExperienceDetailIntro doc={doc} brandLogo={brandLogo} />
      <ExperienceDetailStickyNav doc={doc} activeSectionId={activeSectionId} />
      <div className="xed-itinerary" id="itinerary">
        <div className="xed-days">
          {doc.overview ? <ExperienceOverviewSection overview={doc.overview} /> : null}
          {doc.days.map((day) => (
            <ExperienceDaySection key={day.id} day={day} />
          ))}
        </div>
      </div>
    </div>
  )
}
