import { AccordionGroup } from '@/components/ds/AccordionGroup'
import { SectionOpening } from '@/components/ds/SectionOpening'
import type { EcotoneFaqItem } from '@/components/ui/EcotoneFaqList'

import './ds.css'

const ITEMS: EcotoneFaqItem[] = [
  {
    question: 'Is there electricity and hot water?',
    answer:
      'Yes — solar-powered electricity with 220V outlets in each room for phone and camera charging. Hot water showers are available all day, heated by solar panels. Evening lighting throughout the lodge and common areas.',
  },
  {
    question: 'Can I visit the lodge without booking an experience?',
    answer:
      'No — the lodge is only accessible through one of our programs. This is to protect the reserve and ensure every guest has a guide. The shortest program is 3 days / 2 nights (Soqtapata Pristine Immersion).',
  },
  {
    question: 'What is the fitness level required?',
    answer:
      'Moderate. The walk from the trailhead to the lodge is 45 minutes over uneven terrain. Daily trails vary — some are gentle, others more demanding. A reasonable level of fitness is expected. Minimum age is 8 years.',
  },
  {
    question: 'Is the lodge suitable for families with children?',
    answer:
      'Yes — from age 8. Families often find the lodge environment extraordinary for children. The guides are experienced with young guests and adapt the pace accordingly. The Soqtapata 3D/2N program is the most popular for families.',
  },
  {
    question: 'What should I pack for the lodge?',
    answer:
      "Rubber boots and rain gear are provided. Bring: quick-dry trousers, warm mid-layer fleece (temperatures drop at night at 1,200 m), waterproof jacket, insect repellent (DEET), sunscreen, binoculars, headlamp, and camera. Pack light — you're walking 45 minutes with your bag.",
  },
]

export function LodgeFAQ({
  eyebrow = 'COMMON QUESTIONS',
  headline = 'About Soqtapata Lodge',
  lede = 'Everything you need to know before arriving.',
  items = ITEMS,
}: {
  eyebrow?: string
  headline?: string
  lede?: string
  items?: EcotoneFaqItem[]
}) {
  return (
    <section className="ds-section ds-lodge-faq">
      <div className="ds-section__inner">
        <SectionOpening surface="cream" eyebrow={eyebrow} headline={headline} lede={lede} />
        <AccordionGroup items={items} defaultOpenIndex={0} />
      </div>
    </section>
  )
}
