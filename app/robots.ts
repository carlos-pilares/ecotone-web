import type { MetadataRoute } from 'next'

import { PUBLIC_SITE_ORIGIN } from '@/lib/siteUrl'

/**
 * Site-wide robots rules. Campaign and public marketing pages remain crawlable.
 *
 * Conservation Season Experience Detail demo is intentionally NOT Disallowed:
 * crawlers must be able to fetch the page and honour its `noindex, nofollow`
 * meta. Other Experience Detail demos remain Disallowed.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/studio',
        '/api/',
        '/experiences/detail-demo',
        '/experiences/family-discovery-quest-5d-4n/itinerary-preview-demo',
        '/experiences/family-discovery-quest-5d-4n/full-page-preview-demo',
      ],
    },
    sitemap: `${PUBLIC_SITE_ORIGIN}/sitemap.xml`,
  }
}
