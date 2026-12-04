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
import './experience-detail.css'
import { DETAIL_DEMO_DOC } from './detail-demo-data'

export const metadata: Metadata = {
  title: 'Detailed itinerary demo · Ecotone',
  description:
    'Front-end prototype for Ecotone’s detailed experience itinerary page. Placeholder content only.',
  robots: { index: false, follow: false },
}

/**
 * Temporary local prototype route for the detailed itinerary system.
 * Route-specific: no global SiteHeader — logo + hero context only at the top.
 */
export default async function ExperienceDetailDemoPage() {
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

  return (
    <EcotoneV2Client solidMainNav>
      <IsotipoDefs />
      <div id="ecotone-experience-root" className="xed-detail-demo-no-global-header">
        <ExperienceDetailView doc={DETAIL_DEMO_DOC} brandLogo={brandLogo} />
      </div>
      <ExperiencePageChromeClient />
      <InPageNavDrawerClient />
      <SiteFooter />
    </EcotoneV2Client>
  )
}
