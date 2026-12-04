import Link from 'next/link'

import type { ExperienceDetailDocument } from './types'
import { ExperienceDetailAvailabilityCta } from './ExperienceDetailAvailabilityCta'
import { ExperienceDetailPhoto } from './ExperienceDetailPhoto'
import { DETAIL_SIZES_HERO } from './detailImageSizes'
import { isExperienceDetailPlaceholderImage } from './mediaUtils'
import { SmartLinkCtaAction } from '@/components/shared/SmartLinkCtaAction'
import { CTA_IDS } from '@/lib/ctaIds'

export type ExperienceDetailBrandLogo = {
  src: string
  href: string
}

function PlayIcon() {
  return (
    <svg className="detailHero-video-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 8.8v6.4L16 12 10 8.8Z" fill="currentColor" />
    </svg>
  )
}

function BackChevronIcon() {
  return (
    <svg className="detailHero-back-chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14.5 6.5 9 12l5.5 5.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Detail itinerary hero — logo + back context, then parent experience identity.
 * Copy/CTA values are pre-resolved (mother Experience + optional Detail Page overrides).
 */
export function ExperienceDetailIntro({
  doc,
  brandLogo,
}: {
  doc: ExperienceDetailDocument
  brandLogo: ExperienceDetailBrandLogo
}) {
  const parentHref = doc.parentExperienceHref?.trim()
  const tagline =
    doc.tagline?.trim() ||
    'From highland mist to deep rainforest, five days into Manu.'
  const introImage = doc.introImage
  const routeLabel = doc.breadcrumbRouteLabel?.trim() || 'Manu Road'
  const experienceCrumbLabel =
    doc.breadcrumbExperienceLabel?.trim() ||
    `${doc.parentExperienceLabel?.trim() || doc.experienceName} ${doc.pageNav?.leadDays ?? ''}`.trim()
  const experienceName = doc.experienceName?.trim() || doc.parentExperienceLabel?.trim() || 'Experience'
  const durationLabel =
    doc.pageNav?.leadDays?.trim() || doc.durationLabel?.trim() || '5D · 4N'
  const heroSubheading = doc.heroSubheading?.trim() || 'Your journey, day by day'
  const badges = (doc.heroBadges?.length
    ? doc.heroBadges
    : ['Signature Expeditions', routeLabel]
  ).filter((label) => label !== durationLabel)
  const videoUrl = doc.videoUrl?.trim()
  const videoLabel = doc.videoLabel?.trim() || 'Watch the video'
  const heroCta = doc.heroCta
  const heroCtaLabel = doc.heroCtaLabel?.trim() || 'See Availability'

  return (
    <section className="detailHero" id="top" aria-label="Experience overview">
      <div className="detailHeroText">
        <a href={brandLogo.href} className="detailHero-logo" aria-label="Ecotone home">
          <span className="detailHero-logo-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={brandLogo.src}
              alt="Ecotone"
              className="detailHero-logo-img"
              width={184}
              height={57}
              decoding="async"
            />
          </span>
        </a>

        {parentHref ? (
          <Link href={parentHref} className="detailHero-back">
            <span className="detailHero-back-btn" aria-hidden="true">
              <BackChevronIcon />
            </span>
            <span className="detailHero-back-label">View full experience</span>
          </Link>
        ) : null}

        <nav className="detailHero-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="detailHero-breadcrumb-sep" aria-hidden="true">
            ›
          </span>
          <Link href="/#experiences">Experiences</Link>
          <span className="detailHero-breadcrumb-sep" aria-hidden="true">
            ›
          </span>
          <span>{routeLabel}</span>
          <span className="detailHero-breadcrumb-sep" aria-hidden="true">
            ›
          </span>
          {parentHref ? (
            <Link href={parentHref}>{experienceCrumbLabel}</Link>
          ) : (
            <span>{experienceCrumbLabel}</span>
          )}
          <span className="detailHero-breadcrumb-sep" aria-hidden="true">
            ›
          </span>
          <span>Day by day</span>
        </nav>

        <div className="detailHero-tags" aria-label="Experience taxonomy">
          {badges.map((label) => (
            <span key={label} className="detailHero-glass-tag">
              {label}
            </span>
          ))}
        </div>

        <h1 className="exp-h1">{experienceName}</h1>
        <p className="detailHero-duration">{durationLabel}</p>
        <h2 className="detailHero-subheading">{heroSubheading}</h2>
        <p className="exp-tagline">{tagline}</p>
        <p className="exp-intro-body">{doc.intro}</p>

        <div className="detailHero-actions">
          {heroCta ? (
            <SmartLinkCtaAction
              label={heroCta.label}
              href={heroCta.href}
              openInNewTab={heroCta.openInNewTab}
              rel={heroCta.rel}
              bookingModal={heroCta.bookingModal}
              bookingSummary={heroCta.bookingSummary}
              className="btn btn-primary"
              ctaId={CTA_IDS.EXPERIENCE_STICKY_BOOK}
              bookNowButtonLocation="sticky_nav"
            >
              {heroCta.label}
            </SmartLinkCtaAction>
          ) : (
            <ExperienceDetailAvailabilityCta className="btn btn-primary" label={heroCtaLabel} />
          )}
          {videoUrl ? (
            <a
              href={videoUrl}
              className="detailHero-video"
              target="_blank"
              rel="noopener noreferrer"
            >
              <PlayIcon />
              <span>{videoLabel}</span>
            </a>
          ) : null}
        </div>
      </div>

      {introImage ? (
        <div className="detailHeroMedia" aria-hidden="true">
          <ExperienceDetailPhoto
            image={introImage}
            role="hero"
            sizes={DETAIL_SIZES_HERO}
            decorative
            loading="eager"
            fetchPriority={
              isExperienceDetailPlaceholderImage(introImage) ? undefined : 'high'
            }
          />
        </div>
      ) : null}
    </section>
  )
}
