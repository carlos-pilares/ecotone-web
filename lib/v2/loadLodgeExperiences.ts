import { client } from '@/lib/sanity'
import { loadV2ExperiencesCatalogue } from '@/lib/v2/loadExperiencesCatalogue'
import type { ExperiencesCatalogueCard } from '@/lib/v2/experiences'

const linkedLodgeExperiencesQuery = `{
  "experiences": *[
    _type == "experience"
    && defined(slug.current)
    && $lodgeRef in lodgePresentationRows[].lodge._ref
  ]{ "slug": slug.current },
  "learning": *[
    _type == "experiencePage"
    && defined(slug.current)
    && defined(learningProgramme._ref)
    && (
      $lodgeRef in learningProgramme->lodgePresentationRows[].lodge._ref
      || learningProgramme->fieldBaseRef._ref == $lodgeRef
    )
  ]{ "slug": slug.current }
}`

function cardMatchesSlug(card: ExperiencesCatalogueCard, slug: string) {
  return card.href === `/experiences/${slug}` || card.href.endsWith(`/${slug}`)
}

/** Catalogue cards for experiences already linked to this lodge in CMS. */
export async function loadLodgeExperiences(lodgeRef: string): Promise<ExperiencesCatalogueCard[]> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) {
    return []
  }

  try {
    const [catalogue, linked] = await Promise.all([
      loadV2ExperiencesCatalogue(),
      client.fetch<{ experiences?: { slug?: string }[]; learning?: { slug?: string }[] }>(linkedLodgeExperiencesQuery, {
        lodgeRef,
      }),
    ])
    const slugs = new Set(
      [...(linked.experiences ?? []), ...(linked.learning ?? [])]
        .map((row) => row.slug?.trim())
        .filter((slug): slug is string => Boolean(slug)),
    )
    return catalogue.filter((card) => [...slugs].some((slug) => cardMatchesSlug(card, slug)))
  } catch {
    return []
  }
}
