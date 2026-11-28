import { sanityCachedFetch } from '@/lib/sanityCachedFetch'
import {
  experienceDetailBySlugQuery,
  experienceDetailSlugsQuery,
} from '@/lib/experienceDetailGroq'
import {
  resolveExperienceDetailFromCms,
  type CmsDetailSection,
  type CmsExperienceDetailPresentationOverrides,
} from '@/lib/resolveExperienceDetailFromCms'
import type { ExperienceDetailDocument } from '@/components/experience-detail/types'
import type { SmartLinkGroq } from '@/lib/resolveSmartLink'

type ExperienceDetailCmsRow = {
  _id?: string
  name?: string | null
  slug?: string | null
  duration?: string | null
  tagline?: string | null
  shortDescription?: string | null
  locationLabel?: string | null
  routeLabel?: string | null
  programType?: string | null
  price?: number | null
  priceLabel?: string | null
  mainImageUrl?: string | null
  mainImage?: CmsExperienceDetailPresentationOverrides['heroImageOverride']
  detailPage?: (CmsExperienceDetailPresentationOverrides & {
    _id?: string
    internalTitle?: string | null
    detailSections?: CmsDetailSection[] | null
    ctaSmartLinkOverride?: SmartLinkGroq | null
  }) | null
}

/**
 * Resolve `/experiences/[slug]/detail`:
 * 1) mother Experience by slug
 * 2) Experience Detail Page referencing that Experience
 * 3) combine into front-end document (composition + mother chrome + optional overrides)
 */
export async function getExperienceDetailPage(
  slug: string,
): Promise<ExperienceDetailDocument | null> {
  const trimmed = slug?.trim()
  if (!trimmed) return null

  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) {
    return null
  }

  const row = await sanityCachedFetch<ExperienceDetailCmsRow | null>(
    experienceDetailBySlugQuery,
    { slug: trimmed },
    { key: ['experience-detail', trimmed], tags: ['experience-detail', `experience-detail:${trimmed}`] },
  )

  if (!row?._id || !row.detailPage?._id) return null

  const parentHref = `/experiences/${trimmed}`
  const motherName = row.name?.trim() || 'Experience'
  const dp = row.detailPage

  return resolveExperienceDetailFromCms(
    {
      name: row.name,
      duration: row.duration,
      locationLabel: row.locationLabel,
      routeLabel: row.routeLabel,
      tagline: row.tagline,
      intro: row.shortDescription,
      programType: row.programType,
      price: row.price,
      priceLabel: row.priceLabel,
      mainImageUrl: row.mainImageUrl,
      mainImage: row.mainImage,
      presentation: {
        heroBadgesOverride: dp.heroBadgesOverride,
        heroTitleOverride: dp.heroTitleOverride,
        durationDisplayOverride: dp.durationDisplayOverride,
        heroSubtitleOverride: dp.heroSubtitleOverride,
        heroBodyOverride: dp.heroBodyOverride,
        heroImageOverride: dp.heroImageOverride,
        heroImageAltOverride: dp.heroImageAltOverride,
        priceDisplayOverride: dp.priceDisplayOverride,
        ctaLabelOverride: dp.ctaLabelOverride,
        ctaSmartLinkOverride: dp.ctaSmartLinkOverride,
      },
      detailSections: dp.detailSections ?? [],
    },
    {
      parentExperienceHref: parentHref,
      parentExperienceLabel: motherName,
      breadcrumbExperienceLabel: motherName,
    },
  )
}

export async function getExperienceDetailSlugs(): Promise<string[]> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) {
    return []
  }
  const slugs = await sanityCachedFetch<(string | null)[] | null>(experienceDetailSlugsQuery, undefined, {
    key: ['experience-detail-slugs'],
    tags: ['experience-detail'],
  })
  return (slugs ?? [])
    .filter((s): s is string => typeof s === 'string' && Boolean(s.trim()))
    .map((s) => s.trim())
}
