import type { Metadata } from 'next'

import { BookingConversion } from '@/components/ds/BookingConversion'
import { EditorialSplit } from '@/components/ds/EditorialSplit'
import { ExperienceCollection } from '@/components/ds/ExperienceCollection'
import { GlobalFooter } from '@/components/ds/GlobalFooter'
import { ImmersiveVideo } from '@/components/ds/ImmersiveVideo'
import { LatestFromEcotone } from '@/components/ds/LatestFromEcotone'
import { MetricStrip } from '@/components/ds/MetricStrip'
import { PartnersSection } from '@/components/ds/PartnersSection'
import { SiteChrome } from '@/components/ds/SiteChrome'
import { TechnologyCollection } from '@/components/ds/TechnologyCollection'
import { TestimonialsSection } from '@/components/ds/TestimonialsSection'
import { WhyEcotone } from '@/components/ds/WhyEcotone'
import {
  DS_ARTICLES,
  DS_FEATURED_QUOTES,
  DS_HOME_CONSERVATION_CARDS,
  DS_HOME_NATURE_CARDS,
  DS_MEDIA,
  DS_METRICS,
  DS_PARTNERS,
  DS_REVIEWS,
  DS_TECH,
} from '@/lib/ds/fixtures'
import { DS_ROUTES } from '@/lib/ds/routes'

import '@/components/ds/ds.css'
import './homepage-v2.css'

export const metadata: Metadata = {
  title: 'Homepage v2 preview · Ecotone',
  description: 'Visual review of the Ecotone 2.0 Homepage.',
  robots: { index: false, follow: false },
}

export default function HomepageV2Page() {
  return (
    <div className="ds-home">
      <div className="ds-home-hero">
        <SiteChrome tone="on-media" />
        <ImmersiveVideo />
      </div>
      <MetricStrip metrics={DS_METRICS} />
      <EditorialSplit
        media="start"
        eyebrow="OUR PURPOSE"
        headline="Not a tour. An immersion."
        body="Explore extraordinary landscapes and experience conservation alongside the people who protect them."
        imageUrl={DS_MEDIA.editorial}
        imageAlt="Lodge overlooking the forest at dusk"
        buttonLabel="Explore experiences"
        buttonHref={DS_ROUTES.experiences}
        linkLabel="Learn more"
        linkHref={DS_ROUTES.about}
      />
      <ExperienceCollection
        headline="Choose how you want to go deep"
        groups={[
          {
            title: 'Nature journeys',
            href: DS_ROUTES.experiences,
            linkLabel: 'View all experiences',
            cards: DS_HOME_NATURE_CARDS,
          },
          {
            title: 'Conservation & field learning',
            href: DS_ROUTES.experiencesDetail.conservationSeason,
            linkLabel: 'View all experiences',
            cards: DS_HOME_CONSERVATION_CARDS,
          },
        ]}
      />
      <TestimonialsSection surface="dark" reviews={DS_REVIEWS} quotes={DS_FEATURED_QUOTES} />
      <TechnologyCollection cards={DS_TECH} />
      <WhyEcotone />
      <PartnersSection partners={DS_PARTNERS} />
      <LatestFromEcotone articles={DS_ARTICLES} />
      <BookingConversion imageUrl={DS_MEDIA.panorama} />
      <GlobalFooter />
    </div>
  )
}
