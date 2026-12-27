import { InclusionComparison } from '@/components/ds/InclusionComparison'
import { SectionOpening } from '@/components/ds/SectionOpening'

import './ds.css'

const INCLUDED = [
  { title: 'Private transport', body: 'From and to Cusco.' },
  { title: 'Accommodation', body: 'Room or private cabins, as described in the programme.' },
  { title: 'Full board', body: 'All meals, with options for dietary restrictions. Water, coffee and tea included.' },
  { title: 'Expert guiding', body: 'Guides prepared to lead groups of up to 8 people.' },
  {
    title: 'Activities & equipment',
    body: 'All lodge activities, rubber boots (size requested after booking), and entrance fees to the parks and sites mentioned in the itinerary.',
  },
  { title: 'CIDS research station visit', body: 'A visit to the adjacent conservation research station.' },
]

const EXCLUDED = [
  { title: 'Travel insurance (recommended)' },
  { title: 'Special or technical clothing' },
  { title: 'Other additional or after-hours transportation' },
  { title: 'Liquor or other products from our store' },
  { title: 'Gratuities for the guide and driver' },
  { title: 'International or domestic flights to Cusco' },
  { title: 'Personal medication and first-aid items' },
  { title: 'Laundry services' },
]

export function ExperienceInclusions() {
  return (
    <section className="ds-section">
      <div className="ds-section__inner">
        <SectionOpening
          eyebrow="YOUR ALL-INCLUSIVE JOURNEY"
          headline="Everything you need to explore."
          lede="A fully organised journey from Cusco, with accommodation, meals, transport and expert guiding taken care of."
        />
        <InclusionComparison included={INCLUDED} excluded={EXCLUDED} compact />
      </div>
    </section>
  )
}
