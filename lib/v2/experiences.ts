import type { ExperienceCardData } from '@/lib/experienceCardData'

export const V2_EXPERIENCES_MEDIA = {
  hero: '/v2/experiences/hero',
  journeys: '/v2/experiences/journeys',
  learning: '/v2/experiences/learning',
  tailor: '/v2/experiences/tailor',
} as const

export type ExperiencesCategory = 'all' | 'journeys' | 'learning'

export type ExperiencesCatalogueCard = ExperienceCardData & {
  category: Exclude<ExperiencesCategory, 'all'>
  travellerType?: 'families'
}

export const V2_EXPERIENCES_FAQ = [
  {
    question: 'Which experience is right for me?',
    answer:
      'Journeys focus on discovery; Experiential Learning programmes involve fieldwork and learning. Our team can help you choose.',
  },
  {
    question: 'Do I need previous field experience?',
    answer:
      'No. Journeys are guided by local experts, and Experiential Learning programmes include orientation before fieldwork begins.',
  },
  {
    question: 'Can I customise my journey?',
    answer:
      'Yes. We design journeys for families, universities, research teams and private groups around their interests, learning objectives and travel dates.',
  },
  {
    question: 'How do I book?',
    answer:
      'Open an experience to review the details, or use Book now to start a reservation. For a journey built around your dates and interests, choose Design my journey.',
  },
]

export const EXPERIENCES_CATEGORY_EVENT = 'ecotone-experiences-category'

export function scrollToExperiencesCatalogue() {
  const node = document.getElementById('catalogue')
  if (!node) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  node.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
}

export function requestExperiencesCategory(category: ExperiencesCategory) {
  window.dispatchEvent(new CustomEvent(EXPERIENCES_CATEGORY_EVENT, { detail: category }))
  scrollToExperiencesCatalogue()
}
