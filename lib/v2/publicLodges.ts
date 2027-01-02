import type { Metadata } from 'next'

import { buildAbsoluteSeoMetadata } from '@/lib/buildAbsoluteSeoMetadata'
import { getLodgePageCms } from '@/lib/lodgePageCms'
import { LODGE_DETAILS, type LodgeDetailData } from '@/lib/v2/lodges'

/** Public lodge URL slugs mapped to the approved v2 lodge detail keys. */
export const V2_PUBLIC_LODGE_SLUGS = {
  'soqtapata-lodge': 'soqtapata',
  'romero-rainforest-lodge': 'romero',
  'manu-bio-lodge': 'mbl',
  'manu-learning-centre': 'mlc',
  'wayqecha-lodge': 'wayqecha',
} as const

export type V2PublicLodgeSlug = keyof typeof V2_PUBLIC_LODGE_SLUGS

export const V2_PUBLIC_LODGE_PATHS = Object.keys(V2_PUBLIC_LODGE_SLUGS).map(
  (slug) => `/lodges/${slug}`,
) as `/lodges/${V2PublicLodgeSlug}`[]

export function resolvePublicLodge(publicSlug: string): LodgeDetailData | null {
  const v2Slug = V2_PUBLIC_LODGE_SLUGS[publicSlug as V2PublicLodgeSlug]
  return v2Slug ? (LODGE_DETAILS[v2Slug] ?? null) : null
}

export async function buildPublicLodgeMetadata(publicSlug: string): Promise<Metadata> {
  const lodge = resolvePublicLodge(publicSlug)
  if (!lodge) {
    return { title: 'Lodge · Ecotone', robots: { index: false, follow: false } }
  }

  const resolved = await getLodgePageCms(publicSlug)
  if (resolved.source === 'cms' && resolved.doc?.lodgePageId) {
    return buildAbsoluteSeoMetadata({
      path: `/lodges/${publicSlug}`,
      title: resolved.seo.title,
      description: resolved.seo.description,
      noIndex: resolved.seo.noIndex,
      ogImageUrl: resolved.seo.ogImageUrl,
    })
  }

  return buildAbsoluteSeoMetadata({
    path: `/lodges/${publicSlug}`,
    title: `${lodge.name} · Ecotone`,
    description: lodge.hero.body,
  })
}
