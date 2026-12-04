import type { MetadataRoute } from 'next'

import { PUBLIC_SITE_ORIGIN } from '@/lib/siteUrl'

/**
 * Site-wide robots rules. Campaign and public marketing pages remain crawlable.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/studio',
        '/api/',
        // Internal Experience Detail prototypes — also noindex at page level.
        '/experiences/conservation-season-detail-demo',
        '/experiences/detail-demo',
        '/experiences/family-discovery-quest-5d-4n/itinerary-preview-demo',
        '/experiences/family-discovery-quest-5d-4n/full-page-preview-demo',
      ],
    },
    sitemap: `${PUBLIC_SITE_ORIGIN}/sitemap.xml`,
  }
}
