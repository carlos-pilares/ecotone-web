'use client'

import { useEffect, useMemo, useState } from 'react'

import { useBookingModal } from '@/components/booking/BookingModalContext'
import { BookingConversion } from '@/components/ds/BookingConversion'
import { ConversionBanner } from '@/components/ds/ConversionBanner'
import { EditorialSplit } from '@/components/ds/EditorialSplit'
import { ExperienceCollection } from '@/components/ds/ExperienceCollection'
import { ExperienceGalleryOverlay } from '@/components/ds/ExperienceGalleryOverlay'
import { ExperienceNav } from '@/components/ds/ExperienceNav'
import { FeatureStrip } from '@/components/ds/FeatureStrip'
import { GlobalFooter } from '@/components/ds/GlobalFooter'
import { LodgeAccommodation } from '@/components/ds/LodgeAccommodation'
import { LodgeFacilities } from '@/components/ds/LodgeFacilities'
import { LodgeFAQ } from '@/components/ds/LodgeFAQ'
import { LodgeInclusions } from '@/components/ds/LodgeInclusions'
import { LodgeLocation } from '@/components/ds/LodgeLocation'
import { LodgeScience } from '@/components/ds/LodgeScience'
import { TestimonialsSection } from '@/components/ds/TestimonialsSection'
import { EcotoneTextLink, EcotoneTextLinkButton } from '@/components/ds/EcotoneTextLink'
import { lodgeSoqtapataReviewCards } from '@/data/lodgeSoqtapataStatic'
import { CTA_IDS } from '@/lib/ctaIds'
import type { ExperiencesCatalogueCard } from '@/lib/v2/experiences'
import type { LodgeDetailData, LodgeNavSection } from '@/lib/v2/lodges'
import { V2Picture, v2DesktopSrc } from '@/lib/v2/picture'

const NAV: LodgeNavSection[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'research', label: 'Research' },
  { id: 'experiences', label: 'Experiences' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'faq', label: 'FAQ' },
  { id: 'book', label: 'Book' },
]

export function LodgeDetailView({
  lodge,
  experiences,
}: {
  lodge: LodgeDetailData
  experiences: ExperiencesCatalogueCard[]
}) {
  const { openPlanJourney } = useBookingModal()
  const [activeId, setActiveId] = useState('overview')
  const [galleryId, setGalleryId] = useState<string | null>(null)
  const [galleryStartIndex, setGalleryStartIndex] = useState(0)
  const gallery = lodge.galleries.find((item) => item.id === galleryId) ?? null
  const nav = useMemo(
    () => NAV.filter((section) => lodge.showReviews || section.id !== 'reviews'),
    [lodge.showReviews],
  )
  const openGallery = (id: string, imageBase?: string) => {
    const next = lodge.galleries.find((item) => item.id === id)
    const matchedIndex = imageBase ? (next?.photos.findIndex((photo) => photo.imageBase === imageBase) ?? -1) : 0
    setGalleryStartIndex(matchedIndex >= 0 ? matchedIndex : 0)
    setGalleryId(id)
  }
  const features = useMemo(
    () =>
      lodge.features.map((item) => ({
        title: item.title,
        body: item.body,
        icon: (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.icon} alt="" width={item.iconWidth ?? 40} height={item.iconHeight ?? 40} />
        ),
      })),
    [lodge],
  )
  const cheapestExperience = useMemo(() => {
    return [...experiences]
      .filter((card) => typeof card.price === 'number' && card.price > 0)
      .sort((a, b) => (a.price ?? Number.POSITIVE_INFINITY) - (b.price ?? Number.POSITIVE_INFINITY))[0]
  }, [experiences])
  const startingPrice = lodge.booking.showStartingPrice
    ? (cheapestExperience?.priceLabel?.replace(/^From\s+/i, '')
      ?? (typeof cheapestExperience?.price === 'number'
        ? `USD ${cheapestExperience.price.toLocaleString('en-US')}`
        : undefined))
    : undefined

  useEffect(() => {
    const updateActiveSection = () => {
      if (
        document.documentElement.classList.contains('ds-experience-nav-lock') ||
        document.querySelector('.ds-experience-nav--expanded')
      ) {
        return
      }
      const bar = document.querySelector<HTMLElement>('.ds-experience-nav--glass .ds-experience-nav__bar')
      const marker = (bar?.getBoundingClientRect().bottom ?? 84) + 28
      let current = nav[0]?.id ?? 'overview'
      for (const section of nav) {
        const node = document.getElementById(section.id)
        if (node && node.getBoundingClientRect().top <= marker) current = section.id
      }
      setActiveId(current)
    }

    updateActiveSection()
    window.addEventListener('scroll', updateActiveSection, { passive: true })
    window.addEventListener('resize', updateActiveSection)
    return () => {
      window.removeEventListener('scroll', updateActiveSection)
      window.removeEventListener('resize', updateActiveSection)
    }
  }, [nav])

  const enquire = () =>
    openPlanJourney({
      cta_id: CTA_IDS.LODGE_DESIGN_PROGRAM,
      button_location: 'reserve_section',
    })

  const book = () =>
    openPlanJourney({
      cta_id: CTA_IDS.HEADER_BOOK_NOW,
      button_location: 'sticky_nav',
    })

  return (
    <div className="ds-lodge">
      <section className="ds-page-hero" aria-labelledby="lodge-hero-heading">
        <V2Picture
          base={lodge.hero.imageBase}
          alt={lodge.hero.imageAlt}
          className="ds-page-hero__media"
          loading="eager"
          fetchPriority="high"
        />
        <div className="ds-page-hero__scrim" />
        <div className="ds-page-hero__copy">
          <p className="ds-page-hero__eyebrow">{lodge.hero.eyebrow}</p>
          <h1 id="lodge-hero-heading" className="ds-page-hero__title">
            {lodge.hero.title}
          </h1>
          <p className="ds-page-hero__body">{lodge.hero.body}</p>
          <div className="ds-page-hero__actions">
            <EcotoneTextLink href="#experiences" intent="contextual" surface="dark">
              See experiences
            </EcotoneTextLink>
            <EcotoneTextLinkButton
              intent="contextual"
              surface="dark"
              onClick={() => openGallery(lodge.facilities.galleryId)}
            >
              View photos
            </EcotoneTextLinkButton>
          </div>
        </div>
      </section>

      <FeatureStrip items={features} surface="muted" />

      <ExperienceNav
        material="glass"
        floating
        revealAfter=".ds-page-hero"
        tone="adaptive"
        title={lodge.name}
        activeId={activeId}
        sections={nav}
        onBook={book}
        bookLabel={lodge.booking.navCtaLabel}
        label="Lodge sections"
      />

      <div id="overview" data-nav-surface="light">
        <EditorialSplit
          media="end"
          surface="cream"
          eyebrow={lodge.life.eyebrow}
          headline={lodge.life.headline}
          body={lodge.life.body}
          imageUrl={v2DesktopSrc(lodge.life.imageBase)}
          imageBase={lodge.life.imageBase}
          imageAlt={lodge.life.imageAlt}
        />
        <LodgeLocation
          eyebrow={lodge.location.eyebrow}
          headline={lodge.location.headline}
          lede={lodge.location.lede}
          mapBase={lodge.location.mapBase}
          mapAlt={lodge.location.mapAlt}
          mapsHref={lodge.location.mapsHref}
          arrivalBase={lodge.location.arrivalBase}
          arrivalAlt={lodge.location.arrivalAlt}
          arrivalLead={lodge.location.arrivalLead}
          arrivalBody={lodge.location.arrivalBody}
          steps={lodge.location.steps}
        />
      </div>

      <div id="rooms" data-nav-surface="light">
        <LodgeAccommodation
          eyebrow={lodge.accommodation.eyebrow}
          headline={lodge.accommodation.headline}
          body={lodge.accommodation.body}
          note={lodge.accommodation.note}
          cards={lodge.accommodation.cards}
          onOpenGallery={(id) => openGallery(id)}
        />
      </div>

      <div id="facilities" data-nav-surface="light">
        <LodgeFacilities
          eyebrow={lodge.facilities.eyebrow}
          headline={lodge.facilities.headline}
          lede={lodge.facilities.lede}
          items={lodge.facilities.items}
          onOpenGallery={(imageBase) => openGallery(lodge.facilities.galleryId, imageBase)}
        />
      </div>

      <div id="research" data-nav-surface="dark">
        <LodgeScience
          eyebrow={lodge.science.eyebrow}
          headline={lodge.science.headline}
          lede={lodge.science.lede}
          metrics={lodge.science.metrics}
          methods={lodge.science.methods}
          note={lodge.science.note}
          showCard={lodge.science.showCard}
          cardEyebrow={lodge.science.cardEyebrow}
          cardTitle={lodge.science.cardTitle}
          cardDescription={lodge.science.cardDescription}
          cardHref={lodge.science.cardHref}
        />
      </div>

      <div id="experiences" data-nav-surface="light">
        <ExperienceCollection
          layout="single"
          headline="Explore from here"
          href="/experiences"
          linkLabel="View all experiences"
          cards={experiences}
        />
        <div className="ds-lodge-banner">
          <ConversionBanner
            title={lodge.banner.title}
            description={lodge.banner.description}
            ctaId={CTA_IDS.LODGE_DESIGN_PROGRAM}
          />
        </div>
      </div>

      <div data-nav-surface="light">
        <LodgeInclusions items={lodge.inclusions} />
      </div>

      {lodge.showReviews ? (
        <div id="reviews" data-nav-surface="dark">
          <TestimonialsSection
            surface="dark"
            showRatingSource={false}
            reviews={lodgeSoqtapataReviewCards.flatMap((review) =>
              review.quote
                ? [
                    {
                      quote: review.quote,
                      name: review.authorName ?? '',
                      category: review.experienceName ?? '',
                      source: 'Review source pending verification',
                    },
                  ]
                : [],
            )}
            quotes={[
              {
                quote: '“Super comfortable place. There are no words to describe the beauty of this place.”',
                attribution: 'RICHARD · CALIFORNIA, US · SOQTAPATA 3D/2N',
              },
            ]}
          />
        </div>
      ) : null}

      <div id="faq" data-nav-surface="light">
        <LodgeFAQ
          eyebrow={lodge.faq.eyebrow}
          headline={lodge.faq.headline}
          lede={lodge.faq.lede}
          items={lodge.faq.items}
        />
      </div>

      <div id="book" data-nav-surface="light">
        <BookingConversion
          imageBase={lodge.booking.imageBase}
          imageAlt={lodge.booking.imageAlt}
          eyebrow={lodge.booking.eyebrow}
          headline={lodge.booking.headline}
          body={lodge.booking.body}
          startingPrice={startingPrice}
          showPrice={lodge.booking.showStartingPrice && Boolean(startingPrice)}
          facts={lodge.booking.facts}
          primaryLabel={lodge.booking.primaryLabel}
          primaryHref={lodge.booking.primaryHref}
          onPrimary={lodge.booking.enquire ? enquire : undefined}
        />
      </div>

      <GlobalFooter />

      <ExperienceGalleryOverlay
        open={Boolean(gallery)}
        title={gallery?.title ?? lodge.galleryTitle}
        photos={gallery?.photos ?? []}
        startIndex={galleryStartIndex}
        onClose={() => setGalleryId(null)}
      />
    </div>
  )
}
