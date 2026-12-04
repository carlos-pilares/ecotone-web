import type { SoqtapataPhase1PageNav } from '@/data/soqtapataExperienceLocal'
import { buildBookingSummaryFromCmsExperience } from '@/lib/buildBookingSummaryFromCms'
import type { EcotoneSanityImageField } from '@/lib/ecotoneImage'
import { formatExperiencePriceParts } from '@/lib/formatExperiencePrice'
import { resolveSmartLinkOrLegacy } from '@/lib/resolveSmartLink'
import { sanityImageUrl, SANITY_IMG } from '@/lib/sanity'
import type {
  ExperienceDetailActivity,
  ExperienceDetailCallout,
  ExperienceDetailCalloutVariant,
  ExperienceDetailContentBlock,
  ExperienceDetailDay,
  ExperienceDetailDocument,
  ExperienceDetailImage,
  ExperienceDetailMedia,
  ExperienceDetailMediaLayout,
  ExperienceDetailOverview,
  ExperienceDetailOverviewBlock,
  ExperienceDetailPortableTextBlock,
} from '@/components/experience-detail/types'

/** Raw CMS shapes (loose — matches Studio objects). */
export type CmsDetailMediaImage = {
  image?: EcotoneSanityImageField | null
  alt?: string | null
  photographyBrief?: string | null
}

export type CmsDetailContentBlock = {
  _key?: string
  _type?: string
  body?: ExperienceDetailPortableTextBlock[] | string | null
  layout?: string | null
  images?: CmsDetailMediaImage[] | null
  variant?: string | null
  /** @deprecated Removed from Studio; kept for legacy test docs. */
  eyebrow?: string | null
  title?: string | null
}

export type CmsDetailSubsection = {
  _key?: string
  activityType?: string | null
  customEyebrow?: string | null
  title?: string | null
  location?: string | null
  startTime?: string | null
  staticDuration?: string | null
  checkInTime?: string | null
  checkOutTime?: string | null
  origin?: string | null
  departureTime?: string | null
  destination?: string | null
  arrivalTime?: string | null
  transportType?: string | null
  movementDuration?: string | null
  contentBlocks?: CmsDetailContentBlock[] | null
}

/** Overview narrative subsection — no activity metadata. */
export type CmsOverviewSubsection = {
  _key?: string
  eyebrow?: string | null
  title?: string | null
  contentBlocks?: CmsDetailContentBlock[] | null
}

export type CmsDetailSection = {
  _key?: string
  sectionType?: string | null
  dayNumber?: number | null
  dayStart?: number | null
  dayEnd?: number | null
  navLabel?: string | null
  heroEyebrow?: string | null
  heroTitle?: string | null
  chapterTitle?: string | null
  heroText?: string | null
  heroImage?: EcotoneSanityImageField | null
  heroImageAlt?: string | null
  heroPhotographyBrief?: string | null
  overviewSubsections?: CmsOverviewSubsection[] | null
  /** Day / flexible section activities; also legacy Overview store before migration. */
  subsections?: CmsDetailSubsection[] | null
}

const CMS_FLEXIBLE_SECTION_TYPES = new Set([
  'day',
  'dayRange',
  'chapter',
  'special',
  'addon',
  'practical',
])

function isCmsFlexibleSection(sectionType: string | null | undefined): boolean {
  return CMS_FLEXIBLE_SECTION_TYPES.has(sectionType || '')
}

function cmsSectionNavLabel(section: CmsDetailSection, dayFallback: number): string {
  const authored = trimOrUndefined(section.navLabel)
  if (authored) return authored
  const eyebrow = trimOrUndefined(section.heroEyebrow)
  if (eyebrow) return eyebrow
  if (section.sectionType === 'dayRange' && section.dayStart != null && section.dayEnd != null) {
    return `Days ${section.dayStart}–${section.dayEnd}`
  }
  if (section.sectionType === 'day') {
    return `Day ${section.dayNumber ?? dayFallback}`
  }
  if (section.sectionType === 'special') return 'Special'
  if (section.sectionType === 'addon') return 'Add-on'
  if (section.sectionType === 'practical') return 'Info'
  if (section.sectionType === 'chapter') {
    return trimOrUndefined(section.heroTitle) || 'Chapter'
  }
  return trimOrUndefined(section.heroTitle) || 'Section'
}

export type CmsExperienceDetailPresentationOverrides = {
  heroBadgesOverride?: (string | null)[] | null
  heroTitleOverride?: string | null
  durationDisplayOverride?: string | null
  heroSubtitleOverride?: string | null
  heroBodyOverride?: string | null
  heroImageOverride?: EcotoneSanityImageField | null
  heroImageAltOverride?: string | null
  priceDisplayOverride?: string | null
  ctaLabelOverride?: string | null
  /** Raw smartLink from GROQ — resolved in getExperienceDetailPage / resolver. */
  ctaSmartLinkOverride?: import('@/lib/resolveSmartLink').SmartLinkGroq | null
}

export type CmsExperienceDetailSource = {
  name?: string | null
  duration?: string | null
  locationLabel?: string | null
  routeLabel?: string | null
  audienceLabel?: string | null
  intro?: string | null
  tagline?: string | null
  programType?: string | null
  price?: number | null
  priceLabel?: string | null
  mainImageUrl?: string | null
  /** Mother Experience main image (for default Detail hero). */
  mainImage?: EcotoneSanityImageField | null
  /** Optional page-level presentation overrides from experienceDetailPage. */
  presentation?: CmsExperienceDetailPresentationOverrides | null
  /** Owned by `experienceDetailPage`, not the mother Experience. */
  detailSections?: CmsDetailSection[] | null
}

const PROGRAM_BADGE: Record<string, string> = {
  'nature-core': 'Classic Nature',
  'family-adventure': 'Signature Expeditions',
  'tailor-made': 'Tailor Made',
  signature: 'Signature',
  learning: 'Learning',
}

function slugify(input: string, fallback: string): string {
  const s = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return s || fallback
}

function trimOrUndefined(v: string | null | undefined): string | undefined {
  const t = v?.trim()
  return t ? t : undefined
}

function imageUrlFromCms(
  image: EcotoneSanityImageField | null | undefined,
  width: number,
): string | undefined {
  if (!image?.asset) return undefined
  const url =
    sanityImageUrl({
      image: image as Parameters<typeof sanityImageUrl>[0]['image'],
      url: image.asset.url ?? undefined,
      width,
      fallback: '',
    }) || undefined
  return url || undefined
}

function masterDimsFromField(image: EcotoneSanityImageField | null | undefined): {
  masterWidth?: number
  masterHeight?: number
} {
  const w = image?.asset?.metadata?.dimensions?.width
  const h = image?.asset?.metadata?.dimensions?.height
  return {
    ...(typeof w === 'number' && w > 0 ? { masterWidth: Math.round(w) } : {}),
    ...(typeof h === 'number' && h > 0 ? { masterHeight: Math.round(h) } : {}),
  }
}

function normalizeImage(
  raw: CmsDetailMediaImage | null | undefined,
  width: number = SANITY_IMG.ITINERARY,
): ExperienceDetailImage {
  const field = raw?.image ?? null
  const src = imageUrlFromCms(field, width)
  return {
    ...(src ? { src } : { src: '' }),
    alt: trimOrUndefined(raw?.alt) || 'Image',
    photographyBrief: trimOrUndefined(raw?.photographyBrief),
    ...(field ? { image: field } : {}),
    ...masterDimsFromField(field),
  }
}

function normalizeHeroImage(section: CmsDetailSection): ExperienceDetailImage {
  const field = section.heroImage ?? null
  const src = imageUrlFromCms(field, SANITY_IMG.HERO)
  return {
    ...(src ? { src } : { src: '' }),
    alt: trimOrUndefined(section.heroImageAlt) || trimOrUndefined(section.heroTitle) || 'Section image',
    photographyBrief: trimOrUndefined(section.heroPhotographyBrief),
    ...(field ? { image: field } : {}),
    ...masterDimsFromField(field),
  }
}

function normalizeMediaLayout(layout: string | null | undefined): ExperienceDetailMediaLayout {
  if (layout === 'grid' || layout === 'plus-two') return 'grid'
  if (layout === 'carousel') return 'carousel'
  if (layout === 'plus-one') return 'plus-one'
  return 'single'
}

function normalizeMedia(block: CmsDetailContentBlock): ExperienceDetailMedia {
  const layout = normalizeMediaLayout(block.layout)
  const images = (block.images ?? []).map((img) => normalizeImage(img))
  return { layout, images }
}

const CALLOUT_VARIANT_MAP: Record<string, ExperienceDetailCalloutVariant> = {
  information: 'info',
  info: 'info',
  important: 'important',
  food: 'food',
  lodge: 'lodge',
  checkin: 'checkin',
  included: 'included',
  tip: 'tip',
  warning: 'warning',
}

function normalizeCallout(block: CmsDetailContentBlock): ExperienceDetailCallout {
  const variant = CALLOUT_VARIANT_MAP[block.variant || ''] || 'info'
  // Prefer title; fall back to legacy eyebrow so older documents keep their visible label.
  const title = trimOrUndefined(block.title) || trimOrUndefined(block.eyebrow)
  const body =
    typeof block.body === 'string'
      ? block.body
      : portableTextToPlain(block.body as ExperienceDetailPortableTextBlock[] | null | undefined)
  return {
    variant,
    ...(title ? { title } : {}),
    body: body || '',
  }
}

/** Flatten controlled Portable Text to plain paragraphs (legacy body string). */
export function portableTextToPlain(
  blocks: ExperienceDetailPortableTextBlock[] | null | undefined,
): string {
  if (!Array.isArray(blocks) || blocks.length === 0) return ''
  const paras: string[] = []
  for (const b of blocks) {
    if (b?._type !== 'block' || !Array.isArray(b.children)) continue
    const t = b.children.map((c) => c?.text || '').join('').trim()
    if (t) paras.push(t)
  }
  return paras.join('\n\n')
}

function normalizeContentBlock(block: CmsDetailContentBlock, index: number): ExperienceDetailContentBlock | null {
  const key = block._key || `block-${index}`
  if (block._type === 'experienceDetailTextBlock') {
    const body = Array.isArray(block.body)
      ? (block.body as ExperienceDetailPortableTextBlock[])
      : []
    return { _type: 'text', _key: key, body }
  }
  if (block._type === 'experienceDetailMediaBlock') {
    return { _type: 'media', _key: key, media: normalizeMedia(block) }
  }
  if (block._type === 'experienceDetailCalloutBlock') {
    return { _type: 'callout', _key: key, callout: normalizeCallout(block) }
  }
  return null
}

function normalizeContentBlocks(
  blocks: CmsDetailContentBlock[] | null | undefined,
): ExperienceDetailContentBlock[] {
  return (blocks ?? [])
    .map((b, i) => normalizeContentBlock(b, i))
    .filter((b): b is ExperienceDetailContentBlock => b != null)
}

/**
 * Bridge CMS content blocks → legacy activity fields so older render paths still work.
 * Prefer `contentBlocks` on the activity when present.
 */
function legacyFieldsFromBlocks(contentBlocks: ExperienceDetailContentBlock[]): {
  body?: string
  media?: ExperienceDetailMedia
  callouts?: ExperienceDetailCallout[]
} {
  const textParts: string[] = []
  let media: ExperienceDetailMedia | undefined
  const callouts: ExperienceDetailCallout[] = []
  for (const b of contentBlocks) {
    if (b._type === 'text') {
      const plain = portableTextToPlain(b.body)
      if (plain) textParts.push(plain)
    } else if (b._type === 'media' && !media) {
      media = b.media
    } else if (b._type === 'callout') {
      callouts.push(b.callout)
    }
  }
  return {
    ...(textParts.length ? { body: textParts.join('\n\n') } : {}),
    ...(media ? { media } : {}),
    ...(callouts.length ? { callouts } : {}),
  }
}

function normalizeSubsection(
  sub: CmsDetailSubsection,
  index: number,
  sectionKey: string,
): ExperienceDetailActivity {
  const activityType = sub.activityType || 'static'
  const kind: ExperienceDetailActivity['kind'] =
    activityType === 'movement' ? 'transfer' : activityType === 'editorial' ? 'editorial' : 'static'

  const contentBlocks = normalizeContentBlocks(sub.contentBlocks)
  const legacy = legacyFieldsFromBlocks(contentBlocks)
  const title = trimOrUndefined(sub.title) || 'Untitled'
  const id = slugify(`${sectionKey}-${title}`, `sub-${index}`)

  const duration =
    activityType === 'movement'
      ? trimOrUndefined(sub.movementDuration)
      : trimOrUndefined(sub.staticDuration)

  return {
    id,
    kind,
    title,
    ...(trimOrUndefined(sub.customEyebrow)
      ? { customEyebrow: trimOrUndefined(sub.customEyebrow) }
      : {}),
    ...(kind === 'static'
      ? {
          location: trimOrUndefined(sub.location),
          startTime: trimOrUndefined(sub.startTime),
          checkInTime: trimOrUndefined(sub.checkInTime),
          checkOutTime: trimOrUndefined(sub.checkOutTime),
        }
      : {}),
    ...(kind === 'transfer'
      ? {
          departure:
            sub.origin || sub.departureTime
              ? {
                  label: trimOrUndefined(sub.origin) || '',
                  time: trimOrUndefined(sub.departureTime),
                }
              : undefined,
          arrival:
            sub.destination || sub.arrivalTime
              ? {
                  label: trimOrUndefined(sub.destination) || '',
                  time: trimOrUndefined(sub.arrivalTime),
                }
              : undefined,
          transportMode: trimOrUndefined(sub.transportType),
        }
      : {}),
    ...(duration ? { duration } : {}),
    contentBlocks,
    ...legacy,
    tone: kind === 'transfer' ? 'heroic' : 'default',
  }
}

function normalizeOverviewBlock(
  sub: CmsOverviewSubsection | CmsDetailSubsection,
  index: number,
): ExperienceDetailOverviewBlock {
  const contentBlocks = normalizeContentBlocks(sub.contentBlocks)
  const legacy = legacyFieldsFromBlocks(contentBlocks)
  const title = trimOrUndefined(sub.title)
  const eyebrow =
    'eyebrow' in sub ? trimOrUndefined(sub.eyebrow) : undefined
  const id = slugify(title || eyebrow || '', `overview-block-${index}`)
  return {
    id,
    ...(eyebrow ? { eyebrow } : {}),
    ...(title ? { title } : {}),
    contentBlocks,
    ...legacy,
  }
}

/**
 * Sticky in-page nav from authored detailSections order.
 * Prefer authored navLabel / heroEyebrow; fall back to Day N / Days N–M.
 */
export function buildDetailPageNavFromSections(
  sections: CmsDetailSection[],
  product: {
    name?: string | null
    duration?: string | null
    price?: number | null
    priceLabel?: string | null
  },
): SoqtapataPhase1PageNav {
  const links: SoqtapataPhase1PageNav['links'] = []
  let dayFallback = 0
  for (const section of sections) {
    if (section.sectionType === 'overview') {
      const id = section._key || 'overview'
      links.push({
        href: `#${id}`,
        label: trimOrUndefined(section.navLabel) || trimOrUndefined(section.heroEyebrow) || 'Overview',
        className: 'pnav-top pnav-item',
      })
      continue
    }
    if (isCmsFlexibleSection(section.sectionType)) {
      if (section.sectionType === 'day') dayFallback += 1
      const dayNumber = section.dayNumber ?? dayFallback
      const id =
        section._key ||
        (section.sectionType === 'dayRange' && section.dayStart != null && section.dayEnd != null
          ? `days-${section.dayStart}-${section.dayEnd}`
          : section.sectionType === 'day'
            ? `day-${dayNumber}`
            : slugify(trimOrUndefined(section.heroTitle) || section.sectionType || 'section', 'section'))
      links.push({
        href: `#${id}`,
        label: cmsSectionNavLabel(section, dayFallback),
        className: 'pnav-top pnav-item',
      })
    }
  }

  const name = trimOrUndefined(product.name) || 'Experience'
  const duration = trimOrUndefined(product.duration) || ''
  const priceParts = formatExperiencePriceParts(
    { price: product.price, priceLabel: product.priceLabel },
    { inclusiveExtra: 'all inclusive' },
  )
  const fromNum = priceParts.amount
  const fromSub = [priceParts.suffix, priceParts.footnote].filter(Boolean).join(' · ') || 'per person'
  const fromLabel = fromNum && fromNum !== 'Enquire' ? 'From' : ''

  return {
    leadName: name,
    leadDays: duration,
    fromAriaLabel: [fromLabel, fromNum, fromSub].filter(Boolean).join(' ').trim() || name,
    fromLabel: fromLabel || 'From',
    fromNum,
    fromSub,
    bookHref: '',
    bookLabel: 'Book now',
    links,
  }
}

function buildHeroBadges(cms: CmsExperienceDetailSource): string[] | undefined {
  const program =
    (cms.programType && PROGRAM_BADGE[cms.programType]) || trimOrUndefined(cms.programType)
  const route = trimOrUndefined(cms.routeLabel) || trimOrUndefined(cms.locationLabel)
  const badges = [program, route].filter((v): v is string => Boolean(v))
  return badges.length ? badges : undefined
}

function normalizeStandaloneImage(
  image: EcotoneSanityImageField | null | undefined,
  alt: string | null | undefined,
  width: number,
): ExperienceDetailImage | undefined {
  const field = image ?? null
  const src = imageUrlFromCms(field, width)
  if (!src && !field?.asset && !trimOrUndefined(alt)) return undefined
  return {
    ...(src ? { src } : { src: '' }),
    alt: trimOrUndefined(alt) || 'Image',
    ...(field ? { image: field } : {}),
    ...masterDimsFromField(field),
  }
}

/**
 * Convert CMS detail composition into the approved Experience Detail front-end document.
 * Composition from `experienceDetailPage`; product chrome from mother `experience`.
 * Optional presentation overrides win when set; otherwise mother Experience values apply.
 * Sticky `pageNav` is generated from `detailSections` — never authored on the Detail Page.
 */
export function resolveExperienceDetailFromCms(
  cms: CmsExperienceDetailSource,
  base: Partial<ExperienceDetailDocument> = {},
): ExperienceDetailDocument {
  const sections = cms.detailSections ?? []
  const overviewSection = sections.find((s) => s.sectionType === 'overview')
  const daySections = sections.filter((s) => isCmsFlexibleSection(s.sectionType))
  const ovr = cms.presentation ?? null

  let overview: ExperienceDetailOverview | undefined
  if (overviewSection) {
    const overviewSubs =
      overviewSection.overviewSubsections?.length
        ? overviewSection.overviewSubsections
        : (overviewSection.subsections ?? [])
    const overviewChapterTitle = trimOrUndefined(overviewSection.chapterTitle)
    overview = {
      id: overviewSection._key || 'overview',
      eyebrow: trimOrUndefined(overviewSection.heroEyebrow) || 'Overview',
      title: trimOrUndefined(overviewSection.heroTitle) || 'Overview',
      durationLabel: trimOrUndefined(overviewSection.heroText) || '',
      ...(overviewChapterTitle ? { chapterTitle: overviewChapterTitle } : {}),
      heroImage: normalizeHeroImage(overviewSection),
      blocks: overviewSubs.map((sub, i) => normalizeOverviewBlock(sub, i)),
    }
  }

  const days: ExperienceDetailDay[] = daySections.map((section, i) => {
    const dayNumber =
      section.sectionType === 'day' ? (section.dayNumber ?? i + 1) : undefined
    const dayStart =
      section.sectionType === 'dayRange' && section.dayStart != null
        ? section.dayStart
        : undefined
    const dayEnd =
      section.sectionType === 'dayRange' && section.dayEnd != null
        ? section.dayEnd
        : undefined
    const defaultEyebrow =
      section.sectionType === 'special'
        ? 'Special'
        : section.sectionType === 'addon'
          ? 'Add-on'
          : section.sectionType === 'practical'
            ? 'Info'
            : section.sectionType === 'chapter'
              ? undefined
              : undefined
    const eyebrow = trimOrUndefined(section.heroEyebrow) || defaultEyebrow
    const title =
      trimOrUndefined(section.heroTitle) ||
      (dayNumber != null
        ? `Day ${dayNumber}`
        : dayStart != null && dayEnd != null
          ? `Days ${dayStart}–${dayEnd}`
          : 'Section')
    const chapterTitle = trimOrUndefined(section.chapterTitle)
    const sectionKey =
      section._key ||
      (dayStart != null && dayEnd != null
        ? `days-${dayStart}-${dayEnd}`
        : dayNumber != null
          ? `day-${dayNumber}`
          : slugify(title, `section-${i}`))

    const editorialBlocks =
      section.sectionType === 'chapter' || section.sectionType === 'practical'
        ? (section.overviewSubsections ?? []).map((sub, j) => normalizeOverviewBlock(sub, j))
        : undefined

    return {
      id: sectionKey,
      ...(dayNumber != null ? { dayNumber } : {}),
      ...(dayStart != null ? { dayStart } : {}),
      ...(dayEnd != null ? { dayEnd } : {}),
      ...(eyebrow ? { eyebrow } : {}),
      ...(trimOrUndefined(section.navLabel)
        ? { navLabel: trimOrUndefined(section.navLabel) }
        : {}),
      title,
      ...(chapterTitle ? { chapterTitle } : {}),
      intro: trimOrUndefined(section.heroText),
      heroImage: normalizeHeroImage(section),
      activities: (section.subsections ?? []).map((sub, j) =>
        normalizeSubsection(sub, j, sectionKey),
      ),
      ...(editorialBlocks?.length ? { blocks: editorialBlocks } : {}),
    }
  })

  const motherName = trimOrUndefined(cms.name) || base.experienceName || 'Experience'
  const experienceName =
    trimOrUndefined(ovr?.heroTitleOverride) || motherName
  const durationLabel =
    trimOrUndefined(ovr?.durationDisplayOverride) ||
    trimOrUndefined(cms.duration) ||
    base.durationLabel ||
    ''
  const locationLabel =
    trimOrUndefined(cms.locationLabel) ||
    trimOrUndefined(cms.routeLabel) ||
    base.locationLabel ||
    ''
  const intro =
    trimOrUndefined(ovr?.heroBodyOverride) ||
    trimOrUndefined(cms.intro) ||
    base.intro ||
    ''
  const heroSubheading =
    trimOrUndefined(ovr?.heroSubtitleOverride) || base.heroSubheading

  const badgeOverride = (ovr?.heroBadgesOverride ?? [])
    .map((b) => (typeof b === 'string' ? b.trim() : ''))
    .filter(Boolean)
  const heroBadges =
    badgeOverride.length > 0
      ? badgeOverride
      : (base.heroBadges ?? buildHeroBadges(cms))

  const overrideIntroImage = normalizeStandaloneImage(
    ovr?.heroImageOverride,
    ovr?.heroImageAltOverride || motherName,
    SANITY_IMG.HERO,
  )
  const motherIntroImage =
    normalizeStandaloneImage(cms.mainImage, motherName, SANITY_IMG.HERO) ||
    (trimOrUndefined(cms.mainImageUrl)
      ? { src: cms.mainImageUrl!.trim(), alt: motherName }
      : undefined)
  // Prefer override when it has a real Sanity asset (or non-empty src).
  const introImage =
    overrideIntroImage &&
    (overrideIntroImage.image?.asset || (overrideIntroImage.src && overrideIntroImage.src.trim()))
      ? overrideIntroImage
      : (base.introImage ?? motherIntroImage)

  const priceOverride = trimOrUndefined(ovr?.priceDisplayOverride)
  const generatedPageNav = buildDetailPageNavFromSections(sections, {
    name: experienceName,
    duration: durationLabel,
    price: cms.price,
    priceLabel: cms.priceLabel,
  })
  if (priceOverride) {
    generatedPageNav.fromNum = priceOverride
    generatedPageNav.fromLabel = 'From'
    generatedPageNav.fromAriaLabel = ['From', priceOverride, generatedPageNav.fromSub]
      .filter(Boolean)
      .join(' ')
  }
  const pageNav = base.pageNav ?? generatedPageNav

  const bookingSummary =
    base.bookingSummary !== undefined
      ? base.bookingSummary
      : buildBookingSummaryFromCmsExperience({
          name: motherName,
          tagline: cms.tagline,
          programType: cms.programType,
          route: cms.routeLabel || cms.locationLabel,
          duration: trimOrUndefined(cms.duration) || durationLabel,
          price: cms.price,
          priceLabel: cms.priceLabel,
          mainImageUrl: cms.mainImageUrl,
        })

  const ctaLabelOverride = trimOrUndefined(ovr?.ctaLabelOverride)
  const resolvedCta = ovr?.ctaSmartLinkOverride
    ? resolveSmartLinkOrLegacy(
        ovr.ctaSmartLinkOverride,
        undefined,
        { label: ctaLabelOverride || 'See Availability', href: '#' },
        { pageBookingSummary: bookingSummary },
      )
    : null
  const smartLinkWasAuthored =
    Boolean(ovr?.ctaSmartLinkOverride) &&
    ovr?.ctaSmartLinkOverride?.enabled !== false &&
    (ovr?.ctaSmartLinkOverride?.linkType === 'book' ||
      ovr?.ctaSmartLinkOverride?.linkType === 'booking' ||
      Boolean(ovr?.ctaSmartLinkOverride?.label?.trim()))
  const heroCta =
    smartLinkWasAuthored && resolvedCta
      ? {
          label: ctaLabelOverride || resolvedCta.label,
          href: resolvedCta.href,
          openInNewTab: resolvedCta.openInNewTab,
          rel: resolvedCta.rel,
          ...(resolvedCta.bookingModal ? { bookingModal: resolvedCta.bookingModal } : {}),
          ...(resolvedCta.bookingSummary
            ? { bookingSummary: resolvedCta.bookingSummary }
            : {}),
        }
      : (base.heroCta ?? null)
  const heroCtaLabel = ctaLabelOverride || base.heroCtaLabel

  if (ctaLabelOverride && pageNav) {
    pageNav.bookLabel = ctaLabelOverride
  }
  if (heroCta?.href && !heroCta.bookingModal) {
    pageNav.bookHref = heroCta.href
  }

  return {
    ...base,
    experienceName,
    durationLabel,
    locationLabel,
    audienceLabel: trimOrUndefined(cms.audienceLabel) || base.audienceLabel,
    intro,
    tagline: trimOrUndefined(cms.tagline) || base.tagline,
    ...(heroSubheading ? { heroSubheading } : {}),
    ...(heroBadges ? { heroBadges } : {}),
    ...(introImage ? { introImage } : {}),
    ...(heroCta ? { heroCta } : {}),
    ...(heroCtaLabel ? { heroCtaLabel } : {}),
    ...(trimOrUndefined(cms.routeLabel) || trimOrUndefined(cms.locationLabel)
      ? {
          breadcrumbRouteLabel:
            base.breadcrumbRouteLabel ||
            trimOrUndefined(cms.routeLabel) ||
            trimOrUndefined(cms.locationLabel),
        }
      : {}),
    pageNav,
    bookingSummary: bookingSummary ?? null,
    overview: overview ?? base.overview,
    days: days.length ? days : base.days || [],
  }
}
