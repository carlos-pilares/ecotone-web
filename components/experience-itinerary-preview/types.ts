import type { SoqtapataItineraryDay } from '@/data/soqtapataExperienceLocal'

export type ExperienceItineraryPreviewData = {
  eyebrow: string
  title: string
  lead: string
  /** Optional atmospheric image behind the section intro. */
  introImage?: {
    src: string
    alt: string
  }
  /** Existing experience-page accordion day model. */
  days: SoqtapataItineraryDay[]
  primaryCta: {
    label: string
    href: string
  }
  secondaryCta?: {
    prompt?: string
    label: string
    href: string
  }
}
