import type { Metadata } from 'next'

import { ExperienceItineraryPreview } from '@/components/experience-itinerary-preview'
import { ExperiencePageChromeClient } from '@/components/ExperiencePageChromeClient'
import { EcotoneV2Client } from '@/components/EcotoneV2Client'
import { InPageNavDrawerClient } from '@/components/shared/InPageNavDrawerClient'
import { IsotipoDefs } from '@/components/IsotipoDefs'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'

import '@/components/shared/in-page-nav.css'
import '../../experience-surface.css'
import './itinerary-preview-demo.css'
import { ITINERARY_PREVIEW_DEMO_DATA } from './itinerary-preview-demo-data'

export const metadata: Metadata = {
  title: 'Itinerary preview demo · Family Discovery Quest · Ecotone',
  description:
    'Front-end prototype for an alternative day-by-day itinerary summary section. Local demo only.',
  robots: { index: false, follow: false },
}

/**
 * Isolated local prototype for a new itinerary preview section.
 * Does not replace or modify /experiences/family-discovery-quest-5d-4n.
 */
export default function ItineraryPreviewDemoPage() {
  return (
    <EcotoneV2Client solidMainNav>
      <IsotipoDefs />
      <SiteHeader mainNavSolid />
      <main id="ecotone-experience-root">
        <div className="eip-demo-banner">
          <p>
            <strong>Prototype only</strong> — alternative itinerary summary for Family Discovery Quest.
            Production experience page is unchanged.
          </p>
        </div>

        <ExperienceItineraryPreview data={ITINERARY_PREVIEW_DEMO_DATA} />

        <section className="content-section" id="included" aria-labelledby="eip-included-heading">
          <div className="content-inner">
            <p className="eyebrow">What’s included</p>
            <h2 className="h2" id="eip-included-heading">
              Placeholder included section
            </h2>
            <p className="body" style={{ maxWidth: 560 }}>
              Demo anchor target for “See what’s included →”. Not the production Included block.
            </p>
          </div>
        </section>
      </main>
      <ExperiencePageChromeClient />
      <InPageNavDrawerClient />
      <SiteFooter />
    </EcotoneV2Client>
  )
}
