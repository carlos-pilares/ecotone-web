import { ConversionBanner } from '@/components/ds/ConversionBanner'
import { EditorialSplit } from '@/components/ds/EditorialSplit'
import { ExperienceFAQ } from '@/components/ds/ExperienceFAQ'
import { GlobalFooter } from '@/components/ds/GlobalFooter'
import { SectionOpening } from '@/components/ds/SectionOpening'
import { EcotoneV2Client } from '@/components/EcotoneV2Client'
import { IsotipoDefs } from '@/components/IsotipoDefs'
import { SiteHeader } from '@/components/SiteHeader'
import { ExperiencesCatalogue } from '@/components/v2/ExperiencesCatalogue'
import { ExperiencesWays } from '@/components/v2/ExperiencesWays'
import { V2_EXPERIENCES_FAQ, V2_EXPERIENCES_MEDIA } from '@/lib/v2/experiences'
import { loadV2ExperiencesCatalogue } from '@/lib/v2/loadExperiencesCatalogue'
import { V2Picture, v2DesktopSrc } from '@/lib/v2/picture'

import '@/components/ds/ds.css'
import '@/app/v2/experiences/experiences-v2.css'

export async function ExperiencesPageView() {
  const cards = await loadV2ExperiencesCatalogue()

  return (
    <EcotoneV2Client solidMainNav>
      <div className="ds-experiences">
        <IsotipoDefs />
        <SiteHeader />
      <section className="ds-page-hero" aria-labelledby="experiences-hero-heading">
        <V2Picture
          base={V2_EXPERIENCES_MEDIA.hero}
          alt="River and forested mountains at dusk"
          className="ds-page-hero__media"
          loading="eager"
          fetchPriority="high"
        />
        <div className="ds-page-hero__scrim" />
        <div className="ds-page-hero__copy">
          <p className="ds-page-hero__eyebrow">STAY, EXPLORE & LEARN</p>
          <h1 id="experiences-hero-heading" className="ds-page-hero__title">
            Experience nature differently.
          </h1>
          <p className="ds-page-hero__body">
            Discover the Andes and Amazon. Explore wild landscapes, contribute to conservation and learn through the
            field.
          </p>
        </div>
      </section>

      <ExperiencesWays />

      <div id="catalogue">
        <SectionOpening
          eyebrow="EXPERIENCES"
          headline="Find your next experience."
          lede="Choose a journey that matches your interests, time and way of travelling."
        />
        <ExperiencesCatalogue cards={cards} />
      </div>

      <EditorialSplit
        media="start"
        eyebrow="TAILOR-MADE & ACADEMIC PROGRAMMES"
        headline="Built around your curiosity."
        body="We design journeys for families, universities, research teams and private groups around their interests, learning objectives and travel dates."
        imageUrl={v2DesktopSrc(V2_EXPERIENCES_MEDIA.tailor)}
        imageBase={V2_EXPERIENCES_MEDIA.tailor}
        imageAlt="Group walking a forest trail"
      />

      <div className="ds-experiences-banner">
        <ConversionBanner />
      </div>

      <ExperienceFAQ items={V2_EXPERIENCES_FAQ} />
        <GlobalFooter />
      </div>
    </EcotoneV2Client>
  )
}
