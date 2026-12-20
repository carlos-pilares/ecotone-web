'use client'

import { PartnersBand } from '@/components/shared/PartnersBand'
import { EcotoneFaqList } from '@/components/ui'
import type { PartnerDoc } from '@/lib/queries'

import { WonderJourneyCardImage, WonderResponsiveImage } from '../wonder-beyond-the-wonder/WonderResponsiveImage'
import { ManuVolunteerPhotoCredit } from '../manu-conservation-volunteer/ManuVolunteerPhotoCredit'
import { ManuVolunteerStories } from '../manu-conservation-volunteer/ManuVolunteerStories'
import {
  MCV_ENJOY_COLLAGE,
  MCV_FIELDWORK_FEATURED,
  MCV_FIELDWORK_SUPPORT,
  MCV_VOLUNTEER_STORIES,
} from '../manu-conservation-volunteer/manu-volunteer-images'

import { Mfc2027CampaignProvider } from './Mfc2027CampaignContext'
import { Mfc2027CtaLink } from './Mfc2027CtaLink'
import { Mfc2027DeparturesSection } from './Mfc2027DeparturesSection'
import { Mfc2027LeadModal } from './Mfc2027LeadModal'
import { Mfc2027StickyHeader } from './Mfc2027StickyHeader'
import {
  MFC2027_CTA_EXPLORE_DEPARTURES,
  MFC2027_CTA_GET_FULL_PROGRAMME,
  MFC2027_PRICE_FROM_DISPLAY,
} from './mfc2027-campaign'
import {
  MFC2027_CLOSING_CTA,
  MFC2027_CREW_MOSAIC_BOTTOM,
  MFC2027_CREW_MOSAIC_MAIN,
  MFC2027_CREW_MOSAIC_TOP,
  MFC2027_EXPERIENCE_ADVENTURE,
  MFC2027_STAY_ACCOMMODATION,
  MFC2027_STAY_PANORAMA,
  MFC2027_STAY_SHARED_SPACES,
  MFC2027_STAY_STATION_LIFE,
} from './mfc2027-images'

export type Mfc2027PartnersBandData = {
  eyebrow?: string | null
  title?: string | null
  body?: string | null
  emptyMessage?: string | null
  partners: PartnerDoc[]
}

type HeroVariant = 'a' | 'b' | 'c' | 'd'

const HERO_VARIANTS = {
  a: MCV_FIELDWORK_SUPPORT[2],
  b: MCV_ENJOY_COLLAGE[3],
  c: MCV_VOLUNTEER_STORIES[1].image,
  d: MCV_FIELDWORK_SUPPORT[1],
} as const

const MFC2027_FAQS = [
  {
    question: "Can I join if I'm travelling solo or with friends?",
    answer:
      'Yes. The programme welcomes solo travellers, couples and small groups. Everyone joins the same international crew structure at the station.',
  },
  {
    question: 'Do I need previous conservation experience?',
    answer:
      'No previous field experience is required. Training and orientation are built into the programme before project work begins.',
  },
  {
    question: 'How physically demanding is it?',
    answer:
      'Expect practical field days in warm, humid rainforest conditions and long active days during transport transitions.',
  },
  {
    question: 'What is accommodation like?',
    answer:
      "You'll stay at the Manu Learning Centre in shared accommodation suited to multi-week conservation placements.",
  },
  {
    question: 'How do arrivals and departures work?',
    answer:
      'Departures run on fixed Monday start dates. Detailed logistics and final planning information are shared after enquiry.',
  },
  {
    question: 'What does the price include?',
    answer: `Public price is ${MFC2027_PRICE_FROM_DISPLAY} per person. A full inclusion/exclusion breakdown is provided with the programme pack.`,
  },
  {
    question: 'Is support available during the programme?',
    answer:
      'Yes. Participants are supported by the station and conservation team throughout the four-week placement.',
  },
]

const EXPERIENCE_PILLARS = [
  {
    kicker: 'Purpose',
    title: 'Real conservation work',
    body: 'Contribute to biodiversity monitoring, field data collection and practical research support in Manu.',
    image: MCV_FIELDWORK_SUPPORT[0],
  },
  {
    kicker: 'Belonging',
    title: 'An international crew',
    body: 'Share the experience with people from different countries united by nature, fieldwork and exploration.',
    image: MCV_FIELDWORK_SUPPORT[2],
  },
  {
    kicker: 'Adventure',
    title: 'Life in the Peruvian Amazon',
    body: 'Experience daily station life and rainforest routes in one of the world’s most biodiverse regions.',
    image: MFC2027_EXPERIENCE_ADVENTURE,
  },
] as const

const PROGRAMME_OVERVIEW_ITEMS = [
  {
    title: 'Biodiversity monitoring',
    body: 'Camera-trap checks, field observations and data collection that support long-term wildlife monitoring.',
  },
  {
    title: 'Research station life',
    body: 'Daily routines at the Manu Learning Centre, shared responsibilities and practical immersion in field operations.',
  },
  {
    title: 'Learning in context',
    body: 'Build confidence in field methods while working alongside the team in one of the world’s most biodiverse regions.',
  },
] as const

const INCLUDED_ITEMS = [
  {
    title: 'Accommodation',
    body: 'Accommodation for the full programme duration.',
  },
  {
    title: 'Fieldwork orientation & training',
    body: 'Fieldwork orientation and research training.',
  },
  {
    title: 'Conservation project support',
    body: 'Conservation project supervision and support.',
  },
  {
    title: 'Meals',
    body: 'All meals from the start of field operations.',
  },
  {
    title: 'Programme transport',
    body: 'Transport between Cusco and the station.',
  },
] as const

const NOT_INCLUDED_ITEMS = [
  'International flights and travel insurance',
  'Personal equipment and discretionary spending',
  'Independent plans before or after the programme dates',
  'Any private add-ons not listed in your programme confirmation',
] as const

const STAY_CARDS = [
  {
    kicker: 'Accommodation',
    title: 'Your accommodation',
    body: 'Shared, practical rooms designed for multi-week field stays.',
    image: MFC2027_STAY_ACCOMMODATION,
  },
  {
    kicker: 'Research',
    title: 'Research station life',
    body: 'Daily rhythms shaped by conservation work, learning and rainforest living.',
    image: MFC2027_STAY_STATION_LIFE,
  },
  {
    kicker: 'Community',
    title: 'Shared spaces',
    body: 'Common areas where the crew gathers to rest, eat and exchange experiences.',
    image: MFC2027_STAY_SHARED_SPACES,
  },
] as const

function InlinePhotoCredit({ credit }: { credit?: string }) {
  if (!credit) return null
  return <ManuVolunteerPhotoCredit credit={credit} className="mfc2027-photo-credit" />
}

function Mfc2027PageInner({
  partnersBand,
  heroVariant,
}: {
  partnersBand: Mfc2027PartnersBandData
  heroVariant: HeroVariant
}) {
  const showPartners =
    partnersBand.partners.length > 0 || Boolean(partnersBand.emptyMessage?.trim())
  const heroImage = HERO_VARIANTS[heroVariant]

  return (
    <main className={`mfc2027-page mfc2027-page--hero-${heroVariant}`}>
      <Mfc2027StickyHeader />

      <section
        id="hero"
        className="mfc2027-anchor mfc2027-hero-split mfc2027-hero-split--d"
        aria-labelledby="mfc2027-hero-title"
      >
        <div className="mfc2027-hero-split__inner">
          <div className="mfc2027-hero-copy">
            <p className="mfc2027-eyebrow mfc2027-eyebrow--on-dark">Manu Field Crew 2027</p>
            <h1 id="mfc2027-hero-title" className="mfc2027-hero-title">
              <span>Four weeks in the Amazon.</span>
              <span className="mfc2027-hero-title__accent">Be part of the crew.</span>
            </h1>
            <p className="mfc2027-hero-lead">
              Real conservation. Extraordinary nature. An adventure shared with an international
              crew.
            </p>
            <p className="mfc2027-hero-price">{MFC2027_PRICE_FROM_DISPLAY} per person</p>
            <Mfc2027CtaLink
              variant="prominent"
              ctaLocation="hero"
              ariaLabel="Get the full programme"
            >
              {MFC2027_CTA_GET_FULL_PROGRAMME}
            </Mfc2027CtaLink>
            <a href="#departures-2027" className="mfc2027-text-link mfc2027-text-link--on-dark mfc2027-text-link--chevron">
              {MFC2027_CTA_EXPLORE_DEPARTURES}
            </a>
          </div>

          <div className="mfc2027-hero-media">
            <WonderResponsiveImage
              manifest={heroImage}
              className="mfc2027-hero-split__media"
              pictureClassName="mfc2027-hero-split__picture"
              sizes="(min-width: 900px) 50vw, 100vw"
              priority
            />
          </div>
        </div>
      </section>

      <section id="the-experience" className="mfc2027-section mfc2027-anchor">
        <div className="mfc2027-container">
          <div className="mfc2027-section-head">
            <h2 className="mfc2027-section-title">The experience</h2>
            <p className="mfc2027-section-lede">
              Four weeks of purpose, discovery and shared experiences in the Peruvian Amazon.
            </p>
          </div>
          <div className="mfc2027-card-grid">
            {EXPERIENCE_PILLARS.map((item) => (
              <article key={item.title} className="mfc2027-photo-card">
                <div className="mfc2027-photo-card__media">
                  <WonderJourneyCardImage
                    image={item.image}
                    className="mfc2027-fill-img"
                    sizes="(min-width: 1200px) 30vw, (min-width: 860px) 32vw, 100vw"
                  />
                </div>
                <div className="mfc2027-photo-card__body">
                  <p className="mfc2027-photo-card__kicker">{item.kicker}</p>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="crew" className="mfc2027-section mfc2027-section--dark mfc2027-anchor">
        <div className="mfc2027-container">
          <div className="mfc2027-section-head">
            <p className="mfc2027-eyebrow mfc2027-eyebrow--emphasis">Find your people</p>
            <h2 className="mfc2027-section-title">Come solo. Come with friends. Be part of the crew.</h2>
            <p className="mfc2027-section-lede">
              You don&apos;t need to know anyone before you arrive. Share four weeks of discovery,
              conservation and rainforest life with people who share your curiosity for nature.
            </p>
          </div>

          <div className="mfc2027-crew-mosaic">
            <div className="mfc2027-crew-mosaic__main mfc2027-media-frame">
              <WonderJourneyCardImage
                image={MFC2027_CREW_MOSAIC_MAIN}
                className="mfc2027-fill-img"
                sizes="(min-width: 900px) 55vw, 100vw"
              />
            </div>
            <div className="mfc2027-crew-mosaic__side">
              <div className="mfc2027-crew-mosaic__side-item mfc2027-media-frame">
                <WonderJourneyCardImage
                  image={MFC2027_CREW_MOSAIC_TOP}
                  className="mfc2027-fill-img"
                  sizes="(min-width: 900px) 28vw, 100vw"
                />
              </div>
              <div className="mfc2027-crew-mosaic__side-item mfc2027-media-frame">
                <WonderJourneyCardImage
                  image={MFC2027_CREW_MOSAIC_BOTTOM}
                  className="mfc2027-fill-img"
                  sizes="(min-width: 900px) 28vw, 100vw"
                />
              </div>
            </div>
          </div>

          <div className="mfc2027-crew-points">
            <article>
              <h3>Travel independently</h3>
              <p>Join a shared experience on your own terms.</p>
            </article>
            <article>
              <h3>Bring a friend</h3>
              <p>Experience something extraordinary together.</p>
            </article>
            <article>
              <h3>Find your crew</h3>
              <p>Connect through a shared purpose.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="programme" className="mfc2027-section mfc2027-section--cream mfc2027-anchor">
        <div className="mfc2027-container">
          <div className="mfc2027-section-head">
            <h2 className="mfc2027-section-title">What you&apos;ll be doing</h2>
            <p className="mfc2027-section-lede">
              Four weeks of practical conservation work, field learning and everyday life at a working
              rainforest research station.
            </p>
          </div>
          <div className="mfc2027-programme-lead">
            <article className="mfc2027-programme-lead-media mfc2027-media-frame">
              <WonderJourneyCardImage
                image={MCV_FIELDWORK_FEATURED}
                className="mfc2027-fill-img"
                sizes="(min-width: 900px) 48vw, 100vw"
              />
              <InlinePhotoCredit credit={MCV_FIELDWORK_FEATURED.photoCredit} />
            </article>
            <div className="mfc2027-programme-list">
              {PROGRAMME_OVERVIEW_ITEMS.map((item, index) => (
                <article key={item.title} className="mfc2027-programme-item">
                  <span className="mfc2027-programme-item__index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="where-youll-stay" className="mfc2027-section mfc2027-anchor">
        <div className="mfc2027-container">
          <div className="mfc2027-section-head">
            <p className="mfc2027-eyebrow">Your home in the Amazon</p>
            <h2 className="mfc2027-section-title">Life at the Manu Learning Centre.</h2>
            <p className="mfc2027-section-lede">
              More than a place to stay, the Manu Learning Centre is a working rainforest research
              station where conservation, science and everyday life come together.
            </p>
          </div>

          <div className="mfc2027-stay-hero-media mfc2027-media-frame">
            <WonderJourneyCardImage
              image={MFC2027_STAY_PANORAMA}
              className="mfc2027-fill-img"
              sizes="(min-width: 900px) 88vw, 100vw"
            />
          </div>

          <div className="mfc2027-card-grid">
            {STAY_CARDS.map((item) => (
              <article key={item.title} className="mfc2027-photo-card">
                <div className="mfc2027-photo-card__media">
                  <WonderJourneyCardImage
                    image={item.image}
                    className="mfc2027-fill-img"
                    sizes="(min-width: 900px) 28vw, 100vw"
                  />
                </div>
                <div className="mfc2027-photo-card__body">
                  <p className="mfc2027-photo-card__kicker">{item.kicker}</p>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Mfc2027DeparturesSection />

      <section id="whats-included" className="mfc2027-section mfc2027-anchor">
        <div className="mfc2027-container">
          <div className="mfc2027-section-head">
            <h2 className="mfc2027-section-title">What&apos;s included</h2>
            <p className="mfc2027-section-lede">
              Know what&apos;s covered, so you can focus on the experience.
            </p>
          </div>
          <div className="mfc2027-inclusions-grid">
            <div className="mfc2027-inclusions-col mfc2027-inclusions-col--included">
              <h3>Included</h3>
              <ul>
                {INCLUDED_ITEMS.map((item) => (
                  <li key={item.title}>
                    <span className="mfc2027-inclusion-mark" aria-hidden="true">
                      •
                    </span>
                    <span>
                      <strong>{item.title}</strong>
                      {item.body}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mfc2027-inclusions-col mfc2027-inclusions-col--excluded">
              <h3>Not included</h3>
              <ul>
                {NOT_INCLUDED_ITEMS.map((item) => (
                  <li key={item}>
                    <span className="mfc2027-inclusion-mark" aria-hidden="true">
                      –
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="people" className="mfc2027-anchor">
        <ManuVolunteerStories
          className="mfc2027-stories"
          layout="editorial"
          eyebrow={null}
          title="Stories from the crew."
          intro="Discover Manu through the experiences of people who have been there."
        />
        {showPartners ? (
          <div className="mfc2027-partners-wrap">
            <div className="mfc2027-container">
              <PartnersBand
                className="mcv-partners-band mfc2027-partners-band"
                eyebrow={partnersBand.eyebrow}
                title={partnersBand.title}
                body={partnersBand.body}
                partners={partnersBand.partners}
                emptyMessage={partnersBand.emptyMessage}
              />
            </div>
          </div>
        ) : null}
      </section>

      <section id="faqs" className="mfc2027-section mfc2027-anchor">
        <div className="mfc2027-container">
          <div className="mfc2027-section-head">
            <h2 className="mfc2027-section-title">Good to know.</h2>
            <p className="mfc2027-section-lede">A few things to know before joining the crew.</p>
          </div>
          <EcotoneFaqList items={MFC2027_FAQS} />
        </div>
      </section>

      <section id="closing-cta" className="mfc2027-closing-section mfc2027-anchor" aria-labelledby="mfc2027-closing-title">
        <div className="mfc2027-closing">
          <div className="mfc2027-closing__media mfc2027-media-frame">
            <WonderJourneyCardImage
              image={MFC2027_CLOSING_CTA}
              className="mfc2027-fill-img"
              sizes="(min-width: 900px) 52vw, 100vw"
            />
          </div>
          <div className="mfc2027-closing__copy">
            <p className="mfc2027-eyebrow mfc2027-eyebrow--on-dark">Manu Field Crew 2027</p>
            <h2 id="mfc2027-closing-title" className="mfc2027-closing__title">
              <span className="mfc2027-closing__title-line">Make 2027 the year</span>
              <span className="mfc2027-closing__title-line mfc2027-closing__title-line--accent">
                you actually go.
              </span>
            </h2>
            <p className="mfc2027-closing__lead">
              Four weeks. Real conservation. An adventure worth sharing.
            </p>
            <p className="mfc2027-closing__price">{MFC2027_PRICE_FROM_DISPLAY} per person</p>
            <Mfc2027CtaLink
              variant="prominent"
              ctaLocation="final"
              ariaLabel="Get the full programme"
            >
              {MFC2027_CTA_GET_FULL_PROGRAMME}
            </Mfc2027CtaLink>
          </div>
        </div>
      </section>

      <Mfc2027LeadModal />
    </main>
  )
}

export function Mfc2027PageContent({
  partnersBand,
  heroVariant = 'd',
}: {
  partnersBand: Mfc2027PartnersBandData
  heroVariant?: HeroVariant
}) {
  return (
    <Mfc2027CampaignProvider>
      <Mfc2027PageInner partnersBand={partnersBand} heroVariant={heroVariant} />
    </Mfc2027CampaignProvider>
  )
}
