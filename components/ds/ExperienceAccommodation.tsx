import { LodgeJourneyCard } from '@/components/ds/LodgeJourneyCard'
import { SectionOpening } from '@/components/ds/SectionOpening'
import { DS_ROUTES } from '@/lib/ds/routes'

import './ds.css'

export function ExperienceAccommodation() {
  return (
    <section className="ds-section">
      <div className="ds-section__inner">
        <SectionOpening eyebrow="ACCOMMODATION" headline="Where you’ll stay" lede="2 nights at Soqtapata Lodge." />
        <LodgeJourneyCard href={DS_ROUTES.lodges.soqtapata} layout="single" />
      </div>
    </section>
  )
}
