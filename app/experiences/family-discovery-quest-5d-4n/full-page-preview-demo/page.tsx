import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ExperiencePageChromeClient } from '@/components/ExperiencePageChromeClient'
import { InPageNavDrawerClient } from '@/components/shared/InPageNavDrawerClient'
import { EcotoneV2Client } from '@/components/EcotoneV2Client'
import { SoqtapataPhotoLightbox } from '@/components/SoqtapataPhotoLightbox'
import { IsotipoDefs } from '@/components/IsotipoDefs'
import { ReviewsSection } from '@/components/ReviewsSection'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { TechProductsSection } from '@/components/TechProductsSection'
import { ExperienceOfferTerms } from '@/components/experience/ExperienceOfferTerms'
import { buildSoqtapataBookingSummary } from '@/lib/buildSoqtapataBookingSummary'
import { getActivePromotions } from '@/lib/getPromotions'
import { experienceHasMediaSection } from '@/lib/soqtapataStructuredCms'
import { ExperienceHeroSoqtapata } from '@/components/experience/ExperienceHeroSoqtapata'
import { ExperienceStatsBarSoqtapata } from '@/components/experience/ExperienceStatsBarSoqtapata'
import { ExperiencePageNavSoqtapata } from '@/components/experience/ExperiencePageNavSoqtapata'
import { ExperienceOverviewSoqtapata } from '@/components/experience/ExperienceOverviewSoqtapata'
import { ExperienceItineraryPreview } from '@/components/experience-itinerary-preview'
import { ExperienceLodgeSoqtapata } from '@/components/experience/ExperienceLodgeSoqtapata'
import { ExperienceWildlifeSoqtapata } from '@/components/experience/ExperienceWildlifeSoqtapata'
import { ExperienceIncludesSoqtapata } from '@/components/experience/ExperienceIncludesSoqtapata'
import { ExperienceMediaSoqtapata } from '@/components/experience/ExperienceMediaSoqtapata'
import { ExperienceWhenSoqtapata } from '@/components/experience/ExperienceWhenSoqtapata'
import { ExperienceBeforeYouGoSoqtapata } from '@/components/experience/ExperienceBeforeYouGoSoqtapata'
import { ExperienceTermsSoqtapata } from '@/components/experience/ExperienceTermsSoqtapata'
import { ExperienceResourcesSoqtapata } from '@/components/experience/ExperienceResourcesSoqtapata'
import { ExperienceFaqSoqtapata } from '@/components/experience/ExperienceFaqSoqtapata'
import { ExperienceAlsoCamantiSoqtapata } from '@/components/experience/ExperienceAlsoCamantiSoqtapata'
import { ExperienceBookSoqtapata } from '@/components/experience/ExperienceBookSoqtapata'
import { ExperienceViewTracker } from '@/components/experience/ExperienceViewTracker'
import type { ReviewsSectionProps } from '@/components/ReviewsSection'
import { getExperienceLandingPage } from '@/lib/getExperienceLandingPage'
import { experienceItineraryHasContent } from '@/lib/mapExperienceItinerary'

import '@/components/shared/in-page-nav.css'
import '../../experience-surface.css'
import '../itinerary-preview-demo/itinerary-preview-demo.css'
import './full-page-preview-demo.css'
import { buildItineraryPreviewSectionData } from '../itinerary-preview-demo/itinerary-preview-demo-data'

const SLUG = 'family-discovery-quest-5d-4n'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Full-page itinerary preview demo · Family Discovery Quest · Ecotone',
  description:
    'Isolated full-page prototype: production Family Discovery Quest experience with the new itinerary preview section. Local demo only.',
  robots: { index: false, follow: false },
}

/**
 * Full-page comparison demo.
 * Reuses the live Family Discovery Quest landing composition and swaps ONLY the itinerary section.
 * Does not modify /experiences/family-discovery-quest-5d-4n.
 */
export default async function FamilyDiscoveryFullPagePreviewDemo() {
  const landing = await getExperienceLandingPage(SLUG)
  if (!landing) notFound()

  const {
    experience: ex,
    programType,
    reviewsLayout,
    sectionVisibility: sec,
    reviewsSectionLead,
    reviewsRatingSummary,
    rotatingQuoteItems,
    offerTerms,
  } = landing

  const pageNav = ex.pageNav
  const promotions = await getActivePromotions()
  const bookingSummary = buildSoqtapataBookingSummary(ex.hero, ex.book)

  const reviewsProps: ReviewsSectionProps = {
    sectionClassName: 'sec bg-cream fade',
    contentInnerClassName: 'sec-inner',
    eyebrow: reviewsLayout.eyebrow,
    title: reviewsLayout.headline,
    body: reviewsSectionLead ?? null,
    ratingSummary: reviewsRatingSummary,
    rotatingQuoteItems,
    reviewCards: ex.reviews,
    emptyMessage: reviewsLayout.emptyMessage?.trim() || null,
  }

  const itineraryPreviewData = experienceItineraryHasContent(ex.itinerary)
    ? buildItineraryPreviewSectionData(ex.itinerary.days)
    : null

  return (
    <EcotoneV2Client solidMainNav featuredQuoteItems={rotatingQuoteItems}>
      <ExperienceViewTracker
        experience_name={bookingSummary.experienceName}
        experience_slug={SLUG}
        route={bookingSummary.route}
        program_type={programType ?? bookingSummary.programType}
      />
      <IsotipoDefs />
      <SiteHeader mainNavSolid />
      <SoqtapataPhotoLightbox items={ex.media.lightboxItems} />
      <div id="ecotone-experience-root" className="eip-fullpage-demo">
        <div className="eip-demo-banner">
          <p>
            <strong>Prototype only</strong> — full-page Family Discovery Quest with the new itinerary
            preview section. Production experience page is unchanged.
          </p>
        </div>

        {sec.hero !== false ? (
          <ExperienceHeroSoqtapata data={ex.hero} bookingSummary={bookingSummary} />
        ) : null}
        {sec.highlights !== false ? <ExperienceStatsBarSoqtapata items={ex.stats} /> : null}
        {sec.internalNav !== false ? (
          <ExperiencePageNavSoqtapata data={pageNav} bookingSummary={bookingSummary} />
        ) : null}
        {sec.overview !== false ? <ExperienceOverviewSoqtapata data={ex.overview} /> : null}

        {/* ONLY itinerary swap — production accordion is not used here. */}
        {sec.itinerary !== false && itineraryPreviewData ? (
          <ExperienceItineraryPreview data={itineraryPreviewData} sectionId="itinerary" />
        ) : null}

        {sec.lodge !== false ? <ExperienceLodgeSoqtapata data={ex.lodge} /> : null}
        {sec.wildlife !== false ? <ExperienceWildlifeSoqtapata data={ex.wildlife} /> : null}
        {sec.includes !== false ? <ExperienceIncludesSoqtapata data={ex.includes} /> : null}
        {sec.tech !== false ? (
          <TechProductsSection
            variant="experience"
            products={ex.techProducts}
            includedProductIds={ex.includedProductIds}
            description={ex.techDescription}
            eyebrow={ex.techEyebrow}
            title={ex.techTitle}
          />
        ) : null}
        {sec.media !== false && experienceHasMediaSection(ex.media) ? (
          <ExperienceMediaSoqtapata data={ex.media} />
        ) : null}
        {sec.whenToVisit !== false ? <ExperienceWhenSoqtapata data={ex.when} /> : null}
        {sec.beforeYouGo !== false ? <ExperienceBeforeYouGoSoqtapata data={ex.beforeYouGo} /> : null}
        {sec.reviews !== false ? <ReviewsSection {...reviewsProps} /> : null}
        {sec.terms !== false ? <ExperienceTermsSoqtapata data={ex.terms} /> : null}
        {sec.resources !== false ? (
          <ExperienceResourcesSoqtapata data={ex.resources} experienceName={bookingSummary.experienceName} />
        ) : null}
        {sec.faq !== false ? <ExperienceFaqSoqtapata data={ex.faq} /> : null}
        {sec.related !== false && (ex.also.cards.length > 0 || ex.also.tailorBand) ? (
          <ExperienceAlsoCamantiSoqtapata data={ex.also} promotions={promotions} />
        ) : null}
        {sec.reserve !== false ? (
          <>
            <ExperienceBookSoqtapata data={ex.book} bookingSummary={bookingSummary} />
            <ExperienceOfferTerms items={offerTerms} />
          </>
        ) : null}
      </div>
      <ExperiencePageChromeClient />
      <InPageNavDrawerClient />
      <SiteFooter />
    </EcotoneV2Client>
  )
}
