import { AccordionGroup } from '@/components/ds/AccordionGroup'
import { SectionOpening } from '@/components/ds/SectionOpening'

import './ds.css'

const ITEMS = [
  {
    question: 'Booking & payment',
    answer: 'Approved guest Terms & Conditions wording for booking and payment is pending. Insert the final guest-facing policy after review.',
  },
  {
    question: 'Changes & cancellations',
    answer: 'Approved guest Terms & Conditions wording for changes and cancellations is pending. Insert the final guest-facing policy after review.',
  },
  {
    question: 'Health & fitness',
    answer: 'Approved guest Terms & Conditions wording for health and fitness is pending. Insert the final guest-facing policy after review.',
  },
]

export function ExperienceTerms() {
  return (
    <section className="ds-section ds-experience-terms">
      <div className="ds-section__inner">
        <SectionOpening
          eyebrow="BEFORE YOU BOOK · DRAFT"
          headline="Terms & conditions"
          lede="The guest terms that apply to this experience will be presented here before booking. Final wording is pending approval."
        />
        <AccordionGroup items={ITEMS} defaultOpenIndex={0} />
      </div>
    </section>
  )
}
