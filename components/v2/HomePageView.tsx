import { BookingConversion } from '@/components/ds/BookingConversion'
import { EditorialSplit } from '@/components/ds/EditorialSplit'
import { ExperienceCollection } from '@/components/ds/ExperienceCollection'
import { GlobalFooter } from '@/components/ds/GlobalFooter'
import { ImmersiveVideo } from '@/components/ds/ImmersiveVideo'
import { PartnersSection } from '@/components/ds/PartnersSection'
import { EcotoneV2Client } from '@/components/EcotoneV2Client'
import { IsotipoDefs } from '@/components/IsotipoDefs'
import { SiteHeader } from '@/components/SiteHeader'
import { TechnologyCollection } from '@/components/ds/TechnologyCollection'
import { TestimonialsSection } from '@/components/ds/TestimonialsSection'
import { WhyEcotone } from '@/components/ds/WhyEcotone'
import { DS_PARTNERS } from '@/lib/ds/fixtures'
import { DS_ROUTES } from '@/lib/ds/routes'
import { V2_HOME_FEATURED_QUOTES, V2_HOME_REVIEWS } from '@/lib/v2/homeContent'
import {
  V2_HOME_CONSERVATION_CARDS,
  V2_HOME_MEDIA,
  V2_HOME_NATURE_CARDS,
  V2_HOME_TECH,
} from '@/lib/v2/media'
import { v2DesktopSrc } from '@/lib/v2/picture'

import '@/components/ds/ds.css'
import '@/app/v2/homepage-v2.css'

export async function HomePageView() {
  return (
    <EcotoneV2Client>
      <IsotipoDefs />
      <div className="ds-home">
        <div className="ds-home-hero">
          <SiteHeader mainNavSolid={false} overlayOnHero />
          <ImmersiveVideo />
        </div>
      <EditorialSplit
        media="start"
        eyebrow="OUR PURPOSE"
        headline="Not a tour. An immersion."
        body="Explore extraordinary landscapes and experience conservation alongside the people who protect them."
        imageUrl={v2DesktopSrc(V2_HOME_MEDIA.ourPurpose)}
        imageBase={V2_HOME_MEDIA.ourPurpose}
        imageAlt="Guest pointing toward a waterfall in the cloud forest"
        buttonLabel="Explore experiences"
        buttonHref={DS_ROUTES.experiences}
        linkLabel="Learn more"
        linkHref={DS_ROUTES.about}
      />
      <ExperienceCollection
        groups={[
          {
            title: 'Nature journeys',
            href: DS_ROUTES.experiences,
            linkLabel: 'View all nature journeys',
            cards: V2_HOME_NATURE_CARDS,
          },
          {
            title: 'Conservation & field learning',
            href: DS_ROUTES.experiences,
            linkLabel: 'View all programmes',
            cards: V2_HOME_CONSERVATION_CARDS,
          },
        ]}
      />
      <TestimonialsSection
        surface="dark"
        reviews={[...V2_HOME_REVIEWS]}
        quotes={[...V2_HOME_FEATURED_QUOTES]}
        showRatingSource={false}
        showAggregateRating={false}
      />
      <TechnologyCollection cards={V2_HOME_TECH} />
      <WhyEcotone
        gallery={{
          primary: {
            src: v2DesktopSrc(V2_HOME_MEDIA.travelBig),
            imageBase: V2_HOME_MEDIA.travelBig,
            alt: 'Guest photographing plants in the forest',
          },
          support: [
            {
              src: v2DesktopSrc(V2_HOME_MEDIA.travelSmall1),
              imageBase: V2_HOME_MEDIA.travelSmall1,
              alt: 'Field team examining wildlife at night',
            },
            {
              src: v2DesktopSrc(V2_HOME_MEDIA.travelSmall2),
              imageBase: V2_HOME_MEDIA.travelSmall2,
              alt: 'Wooden lodge dining room in the forest',
            },
          ],
        }}
      />
      <PartnersSection partners={DS_PARTNERS} headline="Working together for conservation" />
      <BookingConversion
        imageUrl={v2DesktopSrc(V2_HOME_MEDIA.reserve)}
        imageBase={V2_HOME_MEDIA.reserve}
        imageAlt="Manu river at dusk"
      />
        <GlobalFooter />
      </div>
    </EcotoneV2Client>
  )
}
