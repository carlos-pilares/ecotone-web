import type { MetadataRoute } from 'next'
import { groq } from 'next-sanity'

import { experienceLandingSlugsQuery } from '@/lib/queries'
import { clientServer } from '@/lib/sanity'
import { absoluteUrl } from '@/lib/siteUrl'
import { V2_PUBLIC_LODGE_PATHS } from '@/lib/v2/publicLodges'

/** Published journal posts that are not marked noIndex, with reliable timestamps. */
const journalSitemapQuery = groq`
  *[_type == "blogPost" && defined(slug.current) && seo.noIndex != true] {
    "slug": slug.current,
    "lastModified": coalesce(publishedAt, _updatedAt)
  }
`

function entry(path: string, lastModified: Date = new Date()): MetadataRoute.Sitemap[number] {
  return { url: absoluteUrl(path === '/' ? '/' : path), lastModified }
}

function parseDate(value: string | null | undefined): Date | null {
  if (!value || typeof value !== 'string') return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

function hasSanityConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() &&
      process.env.NEXT_PUBLIC_SANITY_DATASET?.trim(),
  )
}

/**
 * Public indexable sitemap for Ecotone.
 * Dynamic slugs come from the same Sanity sources used by generateStaticParams.
 * Experience detail routes are omitted until that App Router surface ships on main.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const buildDate = new Date()

  // Static marketing / legal pages that have real App Router pages (no redirect-only indexes).
  // `/lodges` permanently redirects to `/` — omitted on purpose.
  // `/blog` permanently redirects to `/journal` — omit `/blog`.
  // `/v2` preview routes stay non-indexable and are omitted.
  const staticPaths = [
    '/',
    '/experiences',
    '/routes',
    '/about',
    '/journal',
    '/crees-manu',
    '/manu-field-crew-2027',
    '/manu-conservation-volunteer',
    '/wonder-beyond-the-wonder',
    '/privacy-policy',
    '/privacy-policy-app',
    '/terms-of-use',
    '/data-deletion',
  ] as const

  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => entry(path, buildDate))

  for (const path of V2_PUBLIC_LODGE_PATHS) {
    entries.push(entry(path, buildDate))
  }

  if (!hasSanityConfig()) {
    return entries
  }

  const [experienceSlugs, journalRows] = await Promise.all([
    clientServer
      .fetch<(string | null)[] | null>(experienceLandingSlugsQuery)
      .catch(() => null),
    clientServer
      .fetch<Array<{ slug: string | null; lastModified?: string | null }> | null>(journalSitemapQuery)
      .catch(() => null),
  ])

  const seen = new Set(entries.map((e) => e.url))

  const pushPath = (path: string, lastModified: Date = buildDate) => {
    const url = absoluteUrl(path)
    if (seen.has(url)) return
    seen.add(url)
    entries.push({ url, lastModified })
  }

  for (const slug of experienceSlugs ?? []) {
    const s = typeof slug === 'string' ? slug.trim() : ''
    if (!s) continue
    pushPath(`/experiences/${s}`, buildDate)
  }

  for (const row of journalRows ?? []) {
    const s = typeof row?.slug === 'string' ? row.slug.trim() : ''
    if (!s) continue
    pushPath(`/journal/${s}`, parseDate(row.lastModified) ?? buildDate)
  }

  return entries
}
