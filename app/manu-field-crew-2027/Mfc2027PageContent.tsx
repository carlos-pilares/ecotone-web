'use client'

import { PartnersBand } from '@/components/shared/PartnersBand'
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
import { MFC2027_PRICE_FROM_DISPLAY } from './mfc2027-campaign'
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

const EXPERIENCE_PILLARS = [
  {
    title: 'Purpose',
    subtitle: 'Real conservation work',
    body: 'Contribute to biodiversity monitoring, field data collection and practical research support in Manu.',
    image: MCV_FIELDWORK_SUPPORT[0],
  },
  {
    title: 'Belonging',
    subtitle: 'An international crew',
    body: 'Share the experience with people from different countries united by nature, fieldwork and exploration.',
    image: MCV_FIELDWORK_SUPPORT[2],
  },
  {
    title: 'Adventure',
    subtitle: 'Life in the Peruvian Amazon',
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
  'Accommodation for the full programme duration',
  'Fieldwork orientation and research training',
  'Conservation project supervision and support',
  'All meals from the start of field operations',
  'Programme transport between Cusco and the station',
] as const

const NOT_INCLUDED_ITEMS = [
  'International flights and travel insurance',
  'Personal equipment and discretionary spending',
  'Independent plans before or after the programme dates',
  'Any private add-ons not listed in your programme confirmation',
] as const

function InlinePhotoCredit({ credit }: { credit?: string }) {
  if (!credit) return null
  return <ManuVolunteerPhotoCredit credit={credit} className="mfc2027-photo-credit" />
}

function InclusionIcon({ kind }: { kind: 'check' | 'minus' }) {
  if (kind === 'minus') {
    return (
      <svg className="mfc2027-inclusion-icon" viewBox="0 0 20 20" aria-hidden focusable="false">
        <path
          fill="currentColor"
          d="M4.5 10a.75.75 0 0 1 .75-.75h9.5a.75.75 0 0 1 0 1.5h-9.5A.75.75 0 0 1 4.5 10Z"
        />
      </svg>
    )
  }
  return (
    <svg className="mfc2027-inclusion-icon" viewBox="0 0 20 20" aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M16.03 5.47a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L3.97 9.03a.75.75 0 0 1 1.06-1.06l3.22 3.22 6.72-6.72a.75.75 0 0 1 1.06 0Z"
      />
    </svg>
  )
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
    <main className={`mcv-page mfc2027-page mfc2027-page--hero-${heroVariant}`}>
      <Mfc2027StickyHeader />

      {heroVariant === 'd' ? (
        <section
          id="hero"
          className="mfc2027-anchor mfc2027-hero-split mfc2027-hero-split--d"
          aria-labelledby="mfc2027-hero-title"
        >
          <div className="mfc2027-hero-split__panel mfc2027-hero-split__panel--text">
            <div className="mfc2027-hero-split__content">
              <p className="mfc2027-hero-eyebrow">Manu Field Crew 2027</p>
              <h1 id="mfc2027-hero-title" className="mcv-hero-title mfc2027-hero-title">
                <span className="mcv-hero-title-line mcv-hero-title-line--manu">
                  Four weeks in the Amazon.
                </span>
                <span className="mcv-hero-title-line mcv-hero-title-line--crew">Be part of the crew.</span>
              </h1>
              <div className="mfc2027-hero-lower">
                <p className="mcv-hero-lead">
                  Real conservation. Extraordinary nature. An adventure shared with an international
                  crew.
                </p>
                <div className="mcv-hero-action mfc2027-hero-action">
                  <div className="mfc2027-hero-action-primary">
                    <p className="mfc2027-product-clarity">
                      <span className="mfc2027-product-clarity-price">{MFC2027_PRICE_FROM_DISPLAY}</span>
                      <span> per person</span>
                    </p>
                    <Mfc2027CtaLink
                      className="mcv-hero-cta"
                      variant="prominent"
                      ctaLocation="hero"
                      ariaLabel="Get the full programme"
                    >
                      Get the full programme →
                    </Mfc2027CtaLink>
                  </div>
                  <a href="#departures-2027" className="mfc2027-hero-secondary-link">
                    Explore 2027 departures →
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="mfc2027-hero-split__panel mfc2027-hero-split__panel--media">
            <WonderResponsiveImage
              manifest={heroImage}
              className="mfc2027-hero-split__media"
              pictureClassName="mfc2027-hero-split__picture"
              sizes="(min-width: 900px) 50vw, 100vw"
              priority
            />
          </div>
        </section>
      ) : (
        <section
          id="hero"
          className={`mcv-hero mfc2027-anchor mfc2027-hero mfc2027-hero--${heroVariant}`}
          aria-labelledby="mfc2027-hero-title"
        >
          <div className="mcv-hero-bg" aria-hidden>
            <WonderResponsiveImage
              manifest={heroImage}
              className="mcv-media mcv-hero-media mfc2027-hero-media"
              pictureClassName="mfc2027-hero-picture"
              priority
            />
            <div className="mcv-hero-overlay" />
          </div>

          <div className="mcv-container mcv-hero-container">
            <div className="mcv-hero-inner">
              <p className="mfc2027-hero-eyebrow">Manu Field Crew 2027</p>
              <h1 id="mfc2027-hero-title" className="mcv-hero-title mfc2027-hero-title">
                <span className="mcv-hero-title-line mcv-hero-title-line--manu">
                  Four weeks in the Amazon.
                </span>
                <span className="mcv-hero-title-line mcv-hero-title-line--crew">Be part of the crew.</span>
              </h1>
              <div className="mfc2027-hero-lower">
                <p className="mcv-hero-lead">
                  Real conservation. Extraordinary nature. An adventure shared with an international
                  crew.
                </p>
                <div className="mcv-hero-action mfc2027-hero-action">
                  <div className="mfc2027-hero-action-primary">
                    <p className="mfc2027-product-clarity">
                      <span className="mfc2027-product-clarity-price">{MFC2027_PRICE_FROM_DISPLAY}</span>
                      <span> per person</span>
                    </p>
                    <Mfc2027CtaLink
                      className="mcv-hero-cta"
                      variant="prominent"
                      ctaLocation="hero"
                      ariaLabel="Get the full programme"
                    >
                      Get the full programme →
                    </Mfc2027CtaLink>
                  </div>
                  <a href="#departures-2027" className="mfc2027-hero-secondary-link">
                    Explore 2027 departures →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section id="the-experience" className="mcv-section mcv-section--warm mfc2027-anchor">
        <div className="mcv-container">
          <h2 className="mcv-section-title mcv-section-title--large">The experience</h2>
          <p className="mfc2027-section-intro">
            Four weeks of purpose, discovery and shared experiences in the Peruvian Amazon.
          </p>
          <div className="mfc2027-pillars">
            {EXPERIENCE_PILLARS.map((item) => (
              <article key={item.title} className="mfc2027-pillar">
                <div className="mfc2027-pillar-media" aria-hidden={false}>
                  <WonderJourneyCardImage
                    image={item.image}
                    className="mfc2027-pillar-img"
                    sizes="(min-width: 1200px) 30vw, (min-width: 860px) 32vw, 100vw"
                  />
                </div>
                <p className="mfc2027-pillar-title">{item.title}</p>
                <h3>{item.subtitle}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="crew" className="mcv-section mcv-section--dark mfc2027-anchor mfc2027-crew">
        <div className="mcv-container">
          <p className="mfc2027-section-eyebrow mfc2027-section-eyebrow--on-dark">Find your people</p>
          <h2 className="mcv-section-title mcv-section-title--large mfc2027-crew-title">
            <span className="mfc2027-crew-title-line">Come solo. Come with friends.</span>
            <span className="mfc2027-crew-title-line mfc2027-crew-title-line--accent">
              Be part of the crew.
            </span>
          </h2>
          <p className="mfc2027-section-intro mfc2027-section-intro--dark">
            You don&apos;t need to know anyone before you arrive. Share four weeks of discovery,
            conservation and rainforest life with people who share your curiosity for nature.
          </p>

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

      <section
        id="programme"
        className="mcv-section mcv-section--parchment mfc2027-anchor mfc2027-programme"
      >
        <div className="mcv-container">
          <h2 className="mcv-section-title mcv-section-title--large">What you&apos;ll be doing</h2>
          <p className="mfc2027-section-intro">
            Four weeks of practical conservation work, field learning and everyday life at a working
            rainforest research station. Here is what your days in Manu are built around.
          </p>
          <div className="mfc2027-programme-lead">
            <article className="mfc2027-programme-lead-media mfc2027-media-frame">
              <WonderJourneyCardImage
                image={MCV_FIELDWORK_FEATURED}
                className="mfc2027-programme-lead-img"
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
                  <div className="mfc2027-programme-item__copy">
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        id="where-youll-stay"
        className="mcv-section mcv-section--cream mfc2027-anchor mfc2027-stay"
      >
        <div className="mcv-container">
          <p className="mfc2027-section-eyebrow">Your home in the Amazon</p>
          <h2 className="mcv-section-title mcv-section-title--large">
            Life at the Manu Learning Centre.
          </h2>

          <div className="mfc2027-stay-hero-media mfc2027-media-frame">
            <WonderJourneyCardImage
              image={MFC2027_STAY_PANORAMA}
              className="mfc2027-fill-img"
              sizes="(min-width: 900px) 88vw, 100vw"
            />
          </div>

          <p className="mfc2027-section-intro mfc2027-stay-intro">
            More than a place to stay, the Manu Learning Centre is a working rainforest research
            station where conservation, science and everyday life come together.
          </p>

          <div className="mfc2027-stay-modules">
            <article className="mfc2027-stay-module">
              <div className="mfc2027-stay-module__media mfc2027-media-frame">
                <WonderJourneyCardImage
                  image={MFC2027_STAY_ACCOMMODATION}
                  className="mfc2027-fill-img"
                  sizes="(min-width: 900px) 28vw, 100vw"
                />
              </div>
              <h3>Your accommodation</h3>
              <p>Shared, practical rooms designed for multi-week field stays.</p>
            </article>
            <article className="mfc2027-stay-module">
              <div className="mfc2027-stay-module__media mfc2027-media-frame">
                <WonderJourneyCardImage
                  image={MFC2027_STAY_STATION_LIFE}
                  className="mfc2027-fill-img"
                  sizes="(min-width: 900px) 28vw, 100vw"
                />
              </div>
              <h3>Research station life</h3>
              <p>Daily rhythms shaped by conservation work, learning and rainforest living.</p>
            </article>
            <article className="mfc2027-stay-module">
              <div className="mfc2027-stay-module__media mfc2027-media-frame">
                <WonderJourneyCardImage
                  image={MFC2027_STAY_SHARED_SPACES}
                  className="mfc2027-fill-img"
                  sizes="(min-width: 900px) 28vw, 100vw"
                />
              </div>
              <h3>Shared spaces</h3>
              <p>Common areas where the crew gathers to rest, eat and exchange experiences.</p>
            </article>
          </div>
        </div>
      </section>

      <Mfc2027DeparturesSection />

      <section
        id="whats-included"
        className="mcv-section mcv-section--parchment mfc2027-anchor mfc2027-inclusions"
      >
        <div className="mcv-container">
          <h2 className="mcv-section-title mcv-section-title--large">What&apos;s included</h2>
          <p className="mfc2027-section-intro">
            Know what&apos;s covered, so you can focus on the experience.
          </p>
          <div className="mfc2027-inclusions-grid">
            <div className="mfc2027-inclusions-col">
              <h3>Included</h3>
              <ul>
                {INCLUDED_ITEMS.map((item) => (
                  <li key={item}>
                    <InclusionIcon kind="check" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mfc2027-inclusions-col">
              <h3>Not included</h3>
              <ul>
                {NOT_INCLUDED_ITEMS.map((item) => (
                  <li key={item}>
                    <InclusionIcon kind="minus" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="people" className="mfc2027-anchor mfc2027-trust">
        <ManuVolunteerStories
          className="mfc2027-stories"
          layout="editorial"
          eyebrow={null}
          title="Stories from the crew."
          intro="Discover Manu through the experiences of people who have been there."
        />
        {showPartners ? (
          <div className="mfc2027-partners-wrap">
            <div className="mcv-container">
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

      <section id="faqs" className="mcv-section mcv-section--warm mfc2027-anchor mfc2027-faqs-section">
        <div className="mcv-container">
          <h2 className="mcv-section-title mcv-section-title--large">Good to know.</h2>
          <p className="mfc2027-section-intro">
            A few things to know before joining the crew.
          </p>
          <div className="mfc2027-faqs">
            <details>
              <summary>
                <span className="mfc2027-faqs__question">
                  Can I join if I&apos;m travelling solo or with friends?
                </span>
                <span className="mfc2027-faqs__icon" aria-hidden="true" />
              </summary>
              <p>
                Yes. The programme welcomes solo travellers, couples and small groups. Everyone joins
                the same international crew structure at the station.
              </p>
            </details>
            <details>
              <summary>
                <span className="mfc2027-faqs__question">
                  Do I need previous conservation experience?
                </span>
                <span className="mfc2027-faqs__icon" aria-hidden="true" />
              </summary>
              <p>
                No previous field experience is required. Training and orientation are built into the
                programme before project work begins.
              </p>
            </details>
            <details>
              <summary>
                <span className="mfc2027-faqs__question">How physically demanding is it?</span>
                <span className="mfc2027-faqs__icon" aria-hidden="true" />
              </summary>
              <p>
                Expect practical field days in warm, humid rainforest conditions and long active days
                during transport transitions.
              </p>
            </details>
            <details>
              <summary>
                <span className="mfc2027-faqs__question">What is accommodation like?</span>
                <span className="mfc2027-faqs__icon" aria-hidden="true" />
              </summary>
              <p>
                You&apos;ll stay at the Manu Learning Centre in shared accommodation suited to
                multi-week conservation placements.
              </p>
            </details>
            <details>
              <summary>
                <span className="mfc2027-faqs__question">How do arrivals and departures work?</span>
                <span className="mfc2027-faqs__icon" aria-hidden="true" />
              </summary>
              <p>
                Departures run on fixed Monday start dates. Detailed logistics and final planning
                information are shared after enquiry.
              </p>
            </details>
            <details>
              <summary>
                <span className="mfc2027-faqs__question">What does the price include?</span>
                <span className="mfc2027-faqs__icon" aria-hidden="true" />
              </summary>
              <p>
                Public price is {MFC2027_PRICE_FROM_DISPLAY} per person. A full inclusion/exclusion
                breakdown is provided with the programme pack.
              </p>
            </details>
            <details>
              <summary>
                <span className="mfc2027-faqs__question">
                  Is support available during the programme?
                </span>
                <span className="mfc2027-faqs__icon" aria-hidden="true" />
              </summary>
              <p>
                Yes. Participants are supported by the station and conservation team throughout the
                four-week placement.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section
        id="closing-cta"
        className="mfc2027-anchor mfc2027-closing-section"
        aria-labelledby="mfc2027-closing-title"
      >
        <div className="mfc2027-closing">
          <div className="mfc2027-closing__media mfc2027-media-frame">
            <WonderJourneyCardImage
              image={MFC2027_CLOSING_CTA}
              className="mfc2027-fill-img"
              sizes="(min-width: 900px) 52vw, 100vw"
            />
          </div>
          <div className="mfc2027-closing__copy">
            <p className="mfc2027-closing__eyebrow">Manu Field Crew 2027</p>
            <h2 id="mfc2027-closing-title" className="mfc2027-closing__title">
              <span className="mfc2027-closing__title-line">Make 2027 the year</span>
              <span className="mfc2027-closing__title-line mfc2027-closing__title-line--accent">
                you actually go.
              </span>
            </h2>
            <p className="mfc2027-closing__lead">
              Four weeks. Real conservation. An adventure worth sharing.
            </p>
            <p className="mfc2027-closing__price">
              <span className="mfc2027-closing__price-value">{MFC2027_PRICE_FROM_DISPLAY}</span>
              <span> per person</span>
            </p>
            <Mfc2027CtaLink
              className="mfc2027-closing__cta"
              variant="prominent"
              ctaLocation="final"
              ariaLabel="Get the full programme"
            >
              Get the full programme →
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
