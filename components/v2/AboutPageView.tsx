import { AboutBCorp } from '@/components/ds/AboutBCorp'
import { AboutImpact } from '@/components/ds/AboutImpact'
import { AboutPrinciples } from '@/components/ds/AboutPrinciples'
import { AboutTeam } from '@/components/ds/AboutTeam'
import { BookingConversion } from '@/components/ds/BookingConversion'
import { EcotoneTextLink } from '@/components/ds/EcotoneTextLink'
import { EditorialSplit } from '@/components/ds/EditorialSplit'
import { GlobalFooter } from '@/components/ds/GlobalFooter'
import { PartnersSection } from '@/components/ds/PartnersSection'
import { SectionOpening } from '@/components/ds/SectionOpening'
import { EcotoneV2Client } from '@/components/EcotoneV2Client'
import { IsotipoDefs } from '@/components/IsotipoDefs'
import { SiteHeader } from '@/components/SiteHeader'
import { DS_PARTNERS } from '@/lib/ds/fixtures'
import { V2_ABOUT_MEDIA } from '@/lib/v2/media'
import { V2Picture, v2DesktopSrc } from '@/lib/v2/picture'

import '@/components/ds/ds.css'
import '@/app/v2/about/about-v2.css'

export async function AboutPageView() {
  return (
    <EcotoneV2Client solidMainNav>
      <div className="ds-about">
        <IsotipoDefs />
        <SiteHeader />
      <section className="ds-page-hero" aria-labelledby="about-hero-heading">
        <V2Picture
          base={V2_ABOUT_MEDIA.hero}
          alt="Forested mountain landscape under mist"
          className="ds-page-hero__media"
          loading="eager"
          fetchPriority="high"
        />
        <div className="ds-page-hero__scrim" />
        <div className="ds-page-hero__copy">
          <p className="ds-page-hero__eyebrow">MANU & CAMANTI · CUSCO, PERU</p>
          <h1 id="about-hero-heading" className="ds-page-hero__title">
            <span>Travel deeper into nature,</span>
            <span>and closer to what protects it.</span>
          </h1>
          <p className="ds-page-hero__body">
            Ecotone creates immersive journeys across Peru&apos;s Andes - Amazon landscapes, connecting travellers with
            remarkable places, field knowledge, and conservation stories that are alive on the ground.
          </p>
          <div className="ds-page-hero__actions">
            <EcotoneTextLink href="#impact" intent="contextual" surface="dark">
              Our impact
            </EcotoneTextLink>
            <EcotoneTextLink href="#who" intent="contextual" surface="dark">
              Our story
            </EcotoneTextLink>
          </div>
        </div>
      </section>

      <div id="who">
        <EditorialSplit
          media="start"
          surface="light"
          eyebrow="WHO WE ARE"
          headline="Regenerative journeys through Peru’s living landscapes"
          body="Ecotone creates immersive nature journeys across some of Peru’s most biodiverse regions, connecting travellers with the forests, wildlife, science, and communities that protect them."
          features={
            <p className="ds-split__body">
              We partner with lodges, conservation projects, biological stations, and local experts to design experiences
              that go beyond sightseeing. Every journey is built to deepen your relationship with nature while contributing
              to the long-term regeneration of the places you visit. More than travel, Ecotone is a way to explore with
              purpose: to stay, explore, and learn within landscapes that matter.
            </p>
          }
          imageUrl={v2DesktopSrc(V2_ABOUT_MEDIA.whoWeAre)}
          imageBase={V2_ABOUT_MEDIA.whoWeAre}
          imageAlt="Travellers walking through a shallow forest stream"
        />
      </div>

      <SectionOpening
        layout="centred"
        surface="dark"
        eyebrow="WHY WE EXIST"
        headline={
          <>
            Because nature needs more than visitors.
            <br />
            It needs allies.
          </>
        }
        lede="We believe travel can help protect the places it depends on, when it is designed with care. Ecotone connects meaningful journeys with conservation, science, local communities, and long-term value for the landscapes behind every experience."
      />

      <EditorialSplit
        media="start"
        surface="cream"
        eyebrow="A STRONGER FUTURE TOGETHER"
        headline="Ecotone + CREES"
        body="One team. A bigger impact."
        features={
          <>
            <p className="ds-split__body">
              Our combined field-learning, research and conservation experience in Manu supports a shared platform for
              regenerative travel.
            </p>
            <div className="ds-crees-lockup">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="ds-crees-lockup__brand"
                src="/brand/logo-full-horizontal-906730.svg"
                alt="Ecotone"
                width={181}
                height={56}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="ds-crees-lockup__partner"
                src="/ds/partners/crees-manu-lockup.png"
                alt="CREES Manu"
                width={164}
                height={42}
              />
            </div>
          </>
        }
        imageUrl={v2DesktopSrc(V2_ABOUT_MEDIA.ecotoneCrees)}
        imageBase={V2_ABOUT_MEDIA.ecotoneCrees}
        imageAlt="Field team working in the rainforest"
        linkLabel="Our story of integration"
        linkHref="/crees-manu"
      />

      <AboutPrinciples imageBase={V2_ABOUT_MEDIA.different} imageAlt="Children and guides watching wildlife through a spotting scope" />

      <EditorialSplit
        media="end"
        surface="light"
        eyebrow="OUR WAY OF TRAVELLING"
        headline="Slower journeys. Deeper attention. A stronger connection to place."
        body="We design journeys that give travellers time to observe, listen, ask questions, and understand the living systems around them."
        features={
          <p className="ds-split__body">
            That may mean walking quietly through the forest, learning from a biologist, sharing a meal with a local team,
            or noticing how the landscape changes with every hour of light. Ecotone is not about passing through nature. It
            is about learning how to belong, even briefly, to a place.
          </p>
        }
        imageUrl={v2DesktopSrc(V2_ABOUT_MEDIA.ourWay)}
        imageBase={V2_ABOUT_MEDIA.ourWay}
        imageAlt="Woolly monkeys moving through the canopy"
      />

      <AboutTeam
        portraits={{
          'José Pilares': V2_ABOUT_MEDIA.jose,
          'Carlos Pilares': V2_ABOUT_MEDIA.carlos,
          'Quinn Meyer': V2_ABOUT_MEDIA.quinn,
          'Igor Dueñas': V2_ABOUT_MEDIA.igor,
        }}
      />
      <AboutBCorp />
      <div id="impact">
        <AboutImpact />
      </div>
      <PartnersSection partners={DS_PARTNERS} headline="Working together for conservation" />
      <BookingConversion
        imageUrl={v2DesktopSrc(V2_ABOUT_MEDIA.reserve)}
        imageBase={V2_ABOUT_MEDIA.reserve}
        imageAlt="Waterfall in the cloud forest"
      />
        <GlobalFooter />
      </div>
    </EcotoneV2Client>
  )
}
