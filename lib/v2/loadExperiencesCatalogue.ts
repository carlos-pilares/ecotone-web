import { buildHomeExplorerSectionItems } from '@/lib/buildExperienceCardsSectionItems'
import { formatExperienceCardPriceDisplayWithPromotions } from '@/lib/formatExperiencePrice'
import { getActivePromotions } from '@/lib/getPromotions'
import { getHomePage } from '@/lib/getHomePage'
import { HOME_EXPLORER_DEFAULTS } from '@/lib/homeExplorerDefaults'
import { filterHomeExplorerExperiences } from '@/lib/homeExplorerPrograms'
import {
  learningProgrammesForListingQuery,
  mergeExperienceListingRows,
  type LearningProgrammeCardRow,
} from '@/lib/mergeExperienceListingRows'
import { experiencesQuery, type ExperienceFromSanity } from '@/lib/queries'
import { client } from '@/lib/sanity'
import type { ExperiencesCatalogueCard } from '@/lib/v2/experiences'

function priceFields(card: {
  price?: number | null
  priceLabel?: string | null
  experienceId?: string | null
  routeRefId?: string | null
  routeSlug?: string
  programType?: string | null
}, promotions: Awaited<ReturnType<typeof getActivePromotions>>) {
  const display = formatExperienceCardPriceDisplayWithPromotions(card, promotions)
  if (display.kind === 'enquire') {
    return { priceLabel: 'Enquire', priceNote: undefined }
  }
  return {
    priceLabel: `From ${display.amount}`,
    priceNote: display.perPerson || undefined,
  }
}

/** Public catalogue used by the live homepage listing: experiences plus active learning programmes. */
export async function loadV2ExperiencesCatalogue(): Promise<ExperiencesCatalogueCard[]> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) {
    return []
  }

  try {
    const [home, experiences, learningProgrammes, promotions] = await Promise.all([
      getHomePage(),
      client.fetch<ExperienceFromSanity[]>(experiencesQuery),
      client.fetch<LearningProgrammeCardRow[]>(learningProgrammesForListingQuery),
      getActivePromotions(),
    ])
    const merged = mergeExperienceListingRows(Array.isArray(experiences) ? experiences : [], learningProgrammes)
    const listed = filterHomeExplorerExperiences(merged, home)
    const items = buildHomeExplorerSectionItems(listed, {
      cardImageFallback: HOME_EXPLORER_DEFAULTS.cardImageFallbackUrl,
      cardCtaLabel: HOME_EXPLORER_DEFAULTS.cardCtaView,
    })
    const byId = new Map(listed.map((doc) => [doc._id, doc]))

    return items.flatMap(({ key, card }) => {
      const doc = byId.get(key)
      if (!doc) return []
      const learning = doc.programType?.trim() === 'experiential-learning'
      const price = priceFields(card, promotions)
      return [
        {
          ...card,
          ...price,
          durationLabel: doc.duration?.trim() || undefined,
          destinationLabel: card.routeLabel || undefined,
          badgeLabel: card.programTypeLabel || undefined,
          category: learning ? 'learning' : 'journeys',
          travellerType: doc.programType?.trim() === 'family-adventure' ? 'families' : undefined,
        } satisfies ExperiencesCatalogueCard,
      ]
    })
  } catch {
    return []
  }
}
