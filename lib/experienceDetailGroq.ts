/**
 * GROQ for Experience Detail pages.
 * Route resolves by mother Experience slug; composition lives on experienceDetailPage.
 */

import { GROQ_ECOTONE_IMAGE_FIELDS } from '@/lib/ecotoneImage'
import { GROQ_SMART_LINK_FIELDS } from '@/lib/smartLinkGroq'

export const GROQ_EXPERIENCE_DETAIL_MEDIA_IMAGE = `
  image{
    ${GROQ_ECOTONE_IMAGE_FIELDS}
  },
  alt,
  photographyBrief
`

export const GROQ_EXPERIENCE_DETAIL_CONTENT_BLOCKS = `
  contentBlocks[]{
    _key,
    _type,
    body,
    layout,
    images[]{ ${GROQ_EXPERIENCE_DETAIL_MEDIA_IMAGE} },
    variant,
    title,
    eyebrow
  }
`

export const GROQ_EXPERIENCE_DETAIL_SECTIONS = `
  detailSections[]{
    _key,
    sectionType,
    dayNumber,
    dayStart,
    dayEnd,
    navLabel,
    heroEyebrow,
    heroTitle,
    chapterTitle,
    heroText,
    heroImage{
      ${GROQ_ECOTONE_IMAGE_FIELDS}
    },
    heroImageAlt,
    heroPhotographyBrief,
    overviewSubsections[]{
      _key,
      eyebrow,
      title,
      ${GROQ_EXPERIENCE_DETAIL_CONTENT_BLOCKS}
    },
    subsections[]{
      _key,
      activityType,
      customEyebrow,
      title,
      location,
      startTime,
      staticDuration,
      checkInTime,
      checkOutTime,
      origin,
      departureTime,
      destination,
      arrivalTime,
      transportType,
      movementDuration,
      ${GROQ_EXPERIENCE_DETAIL_CONTENT_BLOCKS}
    }
  }
`

export const GROQ_EXPERIENCE_DETAIL_PAGE_OVERRIDES = `
  heroBadgesOverride,
  heroTitleOverride,
  durationDisplayOverride,
  heroSubtitleOverride,
  heroBodyOverride,
  heroImageOverride{
    ${GROQ_ECOTONE_IMAGE_FIELDS}
  },
  heroImageAltOverride,
  priceDisplayOverride,
  ctaLabelOverride,
  ctaSmartLinkOverride { ${GROQ_SMART_LINK_FIELDS} }
`

/** Mother Experience + linked Detail Page by Experience slug. */
export const experienceDetailBySlugQuery = `
*[_type == "experience" && slug.current == $slug][0]{
  _id,
  name,
  "slug": slug.current,
  duration,
  tagline,
  shortDescription,
  programType,
  price,
  priceLabel,
  mainImage{
    ${GROQ_ECOTONE_IMAGE_FIELDS}
  },
  "mainImageUrl": mainImage.asset->url,
  "locationLabel": coalesce(routeRef->name, route),
  "routeLabel": coalesce(routeRef->name, route),
  "detailPage": *[
    _type == "experienceDetailPage" &&
    experience._ref == ^._id
  ][0]{
    _id,
    internalTitle,
    ${GROQ_EXPERIENCE_DETAIL_PAGE_OVERRIDES},
    ${GROQ_EXPERIENCE_DETAIL_SECTIONS}
  }
}
`

/** Slugs that have a Detail Page (for generateStaticParams). */
export const experienceDetailSlugsQuery = `
*[
  _type == "experienceDetailPage" &&
  defined(experience->slug.current)
].experience->slug.current
`
