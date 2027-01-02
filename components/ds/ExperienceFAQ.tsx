import { AccordionGroup } from '@/components/ds/AccordionGroup'
import type { EcotoneFaqItem } from '@/components/ui/EcotoneFaqList'

import './ds.css'

const ITEMS: EcotoneFaqItem[] = [
  {
    question: 'Are wildlife sightings guaranteed?',
    answer:
      'No. Soqtapata is home to a rich range of wildlife, but sightings are never guaranteed. Each visit is shaped by natural conditions and animal behaviour.',
  },
  {
    question: 'What is included in the experience?',
    answer: 'Private transport, accommodation, full board, expert guiding, and activities and equipment.',
  },
  {
    question: 'Can you accommodate dietary requirements?',
    answer: 'Yes. Share dietary requirements when you enquire and the kitchen will plan accordingly.',
  },
  {
    question: 'Are rubber boots provided?',
    answer: 'Yes. Rubber boots are provided after booking, once your size is confirmed.',
  },
]

export function ExperienceFAQ({ items = ITEMS }: { items?: EcotoneFaqItem[] }) {
  return (
    <section className="ds-section ds-experience-faq">
      <div className="ds-section__inner">
        <h2 className="ds-experience-faq__title">Questions? Answers.</h2>
        <AccordionGroup items={items} defaultOpenIndex={0} />
      </div>
    </section>
  )
}
