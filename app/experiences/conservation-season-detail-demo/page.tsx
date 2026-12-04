import type { Metadata } from 'next'

import { ExperiencePageChromeClient } from '@/components/ExperiencePageChromeClient'
import { EcotoneV2Client } from '@/components/EcotoneV2Client'
import { ExperienceDetailView } from '@/components/experience-detail/ExperienceDetailView'
import { InPageNavDrawerClient } from '@/components/shared/InPageNavDrawerClient'
import { IsotipoDefs } from '@/components/IsotipoDefs'
import { SiteFooter } from '@/components/SiteFooter'
import { getSiteSettingsShell } from '@/lib/getSiteSettingsShell'
import { resolveHeaderLogoDarkUrl } from '@/lib/headerLogoPublic'

import '@/components/shared/in-page-nav.css'
import '../experience-surface.css'
import '../detail-demo/experience-detail.css'
import { CONSERVATION_SEASON_DETAIL_DOC } from './conservation-season-detail-demo-data'

export const metadata: Metadata = {
  title: 'Conservation Season · MLC 4W · Detail demo · Ecotone',
  description:
    'Front-end prototype for the Conservation Season · MLC 4W detailed itinerary page. Content transcribed from the WeTravel product page.',
  robots: { index: false, follow: false },
}

/**
 * Temporary local prototype route for the Conservation Season detailed itinerary.
 * Same chrome pattern as /experiences/detail-demo: no global SiteHeader — logo + hero context only.
 * Append `?assetReview=1` to show stable photography slot IDs for Product Owner review.
 */
export default async function ConservationSeasonDetailDemoPage({
  searchParams,
}: {
  searchParams?: Promise<{ assetReview?: string | string[] }>
}) {
  const shell = await getSiteSettingsShell()
  const rawHome = (shell.homePath || '/').trim()
  const logoHref = /^https?:\/\//i.test(rawHome)
    ? rawHome
    : rawHome.startsWith('/')
      ? rawHome
      : `/${rawHome}`
  const brandLogo = {
    src: resolveHeaderLogoDarkUrl(shell.headerLogoDarkUrl),
    href: logoHref,
  }

  const params = searchParams ? await searchParams : {}
  const rawReview = params.assetReview
  const assetReview =
    rawReview === '1' || (Array.isArray(rawReview) && rawReview.includes('1'))

  return (
    <EcotoneV2Client solidMainNav>
      <IsotipoDefs />
      <div id="ecotone-experience-root" className="xed-detail-demo-no-global-header">
        <ExperienceDetailView
          doc={CONSERVATION_SEASON_DETAIL_DOC}
          brandLogo={brandLogo}
          assetReview={assetReview}
        />
      </div>
      <ExperiencePageChromeClient />
      <InPageNavDrawerClient />
      <SiteFooter />
    </EcotoneV2Client>
  )
}
