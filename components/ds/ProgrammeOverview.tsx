'use client'

import { useState } from 'react'

import { JourneyCard } from '@/components/ds/JourneyCard'
import { ProgrammeDetail, type ProgrammeDetailTopic } from '@/components/ds/ProgrammeDetail'
import { SectionOpening } from '@/components/ds/SectionOpening'

import './ds.css'

export function ProgrammeOverview({ contained = false }: { contained?: boolean }) {
  const [topic, setTopic] = useState<ProgrammeDetailTopic | null>(null)

  return (
    <section className="ds-section ds-programme-overview">
      <div className="ds-section__inner">
        <SectionOpening
          eyebrow="THE PROGRAMME"
          headline="How you learn in the field"
          lede="Discover how the programme unfolds and what everyday life looks like at the research station."
        />
        <div className="ds-programme-overview__cards">
          <JourneyCard
            imageUrl="/ds/programme/how-it-works.jpg"
            imageAlt="Andes to Amazon landscape"
            eyebrow="THE JOURNEY"
            title="How it works"
            description="From your arrival in Cusco to contributing to ongoing conservation research."
            actionLabel="Explore the journey"
            onReveal={() => setTopic('how-it-works')}
          />
          <JourneyCard
            imageUrl="/ds/programme/typical-day.jpg"
            imageAlt="Fieldwork at the research station"
            eyebrow="DAILY LIFE"
            title="A typical day"
            description="Discover the rhythm of fieldwork, project activities and life at the research station."
            actionLabel="Explore a day"
            onReveal={() => setTopic('typical-day')}
          />
        </div>
      </div>
      {topic ? <ProgrammeDetail topic={topic} open contained={contained} onClose={() => setTopic(null)} /> : null}
    </section>
  )
}
