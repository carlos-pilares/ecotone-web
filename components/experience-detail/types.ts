import type { ExperienceBookingSummary } from '@/components/booking/types'
import type { SoqtapataPhase1PageNav } from '@/data/soqtapataExperienceLocal'
import type { EcotoneSanityImageField } from '@/lib/ecotoneImage'

export type ExperienceDetailCalloutVariant =
  | 'info'
  | 'tip'
  | 'included'
  | 'important'
  | 'warning'
  /** CMS Experience Detail variants (styled via CSS aliases). */
  | 'food'
  | 'lodge'
  | 'checkin'

export type ExperienceDetailPortableTextSpan = {
  _type?: string
  text?: string
  marks?: string[]
}

export type ExperienceDetailPortableTextBlock = {
  _type?: string
  _key?: string
  style?: string
  listItem?: string
  level?: number
  children?: ExperienceDetailPortableTextSpan[]
  markDefs?: Array<{ _key?: string; _type?: string; href?: string | null }>
}

export type ExperienceDetailCallout = {
  variant: ExperienceDetailCalloutVariant
  title?: string
  /** Plain-text fallback / accessibility string. */
  body: string
  /**
   * Optional rich body (marks such as strong/em). When present, rendered instead
   * of plain `body` while keeping `body` as the plain-text equivalent.
   */
  bodyPortable?: ExperienceDetailPortableTextBlock[]
}

/** Local AVIF/WebP ladder (same convention as WBTW / MFC campaign images). */
export type ExperienceDetailLocalResponsive = {
  basePath: string
  sizes: Array<{ name: 'mobile' | 'tablet' | 'desktop'; width: number }>
}

export type ExperienceDetailImage = {
  /**
   * Public photograph URL (legacy / fallback). Empty / omitted / slot SVG = placeholder.
   * Prefer `image` (full Sanity object) for the Ecotone responsive pipeline.
   */
  src?: string
  alt: string
  /**
   * Authoring / design guidance for an EMPTY slot only.
   * Not a public photo caption — never shown once a real image is present.
   */
  photographyBrief?: string
  /**
   * @deprecated Prefer `photographyBrief`. Kept for existing demo data.
   * Same rendering semantics: empty-slot guidance only.
   */
  slotLabel?: string
  /** Full Sanity image field (asset + crop/hotspot + metadata) for EcotoneImage. */
  image?: EcotoneSanityImageField | null
  masterWidth?: number | null
  masterHeight?: number | null
  /**
   * Local optimised AVIF/WebP set under `public/`. Used by Experience Detail demos
   * before CMS assets exist. Prefer Sanity `image` in production.
   */
  localResponsive?: ExperienceDetailLocalResponsive
  /**
   * Stable photography slot ID (e.g. CS-PR-IMG-01). Used by asset-review mode;
   * never shown in the customer-facing view.
   */
  assetSlotId?: string
  /**
   * Per-asset art direction for `object-fit: cover` crops (CSS object-position).
   * Does not change global media layout.
   */
  objectPosition?: string
}

/**
 * Itinerary media layout:
 * - grid: 1 large + up to 2 supporting (legacy alias: plus-two)
 * - carousel: one large frame, multiple slides
 * - single / plus-one: legacy editorial rhythms (still supported)
 */
export type ExperienceDetailMediaLayout =
  | 'grid'
  | 'carousel'
  | 'single'
  | 'plus-one'
  | 'plus-two'

export type ExperienceDetailMedia = {
  layout: ExperienceDetailMediaLayout
  /** Flexible list; grid uses up to 3, carousel uses 1–8. */
  images: ExperienceDetailImage[]
}

/** Ordered CMS content blocks for a subsection (any count, any order). */
export type ExperienceDetailContentBlock =
  | {
      _type: 'text'
      _key: string
      body: ExperienceDetailPortableTextBlock[]
    }
  | {
      _type: 'media'
      _key: string
      media: ExperienceDetailMedia
    }
  | {
      _type: 'callout'
      _key: string
      callout: ExperienceDetailCallout
    }

/** Activity kinds: static / movement (transfer) / editorial (custom eyebrow). */
export type ExperienceDetailActivityKind = 'static' | 'transfer' | 'editorial'

/** One end of a movement route (place + optional clock time). */
export type ExperienceDetailRoutePoint = {
  label: string
  time?: string
}

export type ExperienceDetailActivity = {
  id: string
  kind: ExperienceDetailActivityKind
  title: string
  /** Optional authored eyebrow; overrides Static / Movement defaults when set. */
  customEyebrow?: string
  /** Static: place where the activity happens. */
  location?: string
  /** Static: activity start clock time (not a travel departure). */
  startTime?: string
  /**
   * Accommodation check-in clock (e.g. “12:30 hs”).
   * Rendered as compact secondary metadata under the heading — never as an eyebrow.
   */
  checkInTime?: string
  /**
   * Accommodation check-out clock (e.g. “10:00 hs”).
   * Rendered as compact secondary metadata under the heading — never as an eyebrow.
   */
  checkOutTime?: string
  /** Movement: origin place + optional departure time. */
  departure?: ExperienceDetailRoutePoint
  /** Movement: destination place + optional arrival time. */
  arrival?: ExperienceDetailRoutePoint
  duration?: string
  /** Movement: transport mode (e.g. Private vehicle). */
  transportMode?: string
  /**
   * Preferred: ordered content blocks from CMS (text / media / callout).
   * When present, the activity renderer uses this instead of flat body/media/callouts.
   */
  contentBlocks?: ExperienceDetailContentBlock[]
  /** Legacy / demo flat body — used when contentBlocks is absent. */
  body?: string
  media?: ExperienceDetailMedia
  /** Prefer `callouts` when more than one note is needed. */
  callout?: ExperienceDetailCallout
  callouts?: ExperienceDetailCallout[]
  /**
   * Editorial tone for right-column rhythm.
   * - default: standard activity
   * - warm: meals, overnight, quieter pauses
   * - heroic: key discovery / movement moments
   */
  tone?: 'default' | 'warm' | 'heroic'
}

/** Editorial block inside Overview / chapter sections (not a timed activity). */
export type ExperienceDetailOverviewBlock = {
  id: string
  /** Optional small label above the title. */
  eyebrow?: string
  title?: string
  /** Optional in-page hash link for programme-summary / At a glance items. */
  href?: string
  contentBlocks?: ExperienceDetailContentBlock[]
  body?: string
  media?: ExperienceDetailMedia
  callout?: ExperienceDetailCallout
  callouts?: ExperienceDetailCallout[]
}

/** Compact At a glance accordion row (programme index). */
export type ExperienceDetailGlanceItem = {
  id: string
  title: string
  href: string
  /** Nested activity / subsection links shown when expanded. */
  children?: Array<{ id: string; title: string; href: string }>
}

/** Chapter 0 — how the experience works, before Day 1. */
export type ExperienceDetailOverview = {
  id: string
  /**
   * Left-panel title when `chapterTitle` is set (Ecotone editorial standard).
   * Legacy Family Discovery: small uppercase eyebrow above `title`.
   */
  eyebrow: string
  /**
   * Legacy left-panel main title (Family Discovery).
   * When `chapterTitle` is set, this is unused in the left panel and may hold a
   * short programme label for authoring only.
   */
  title: string
  /** Left-panel secondary line, e.g. 5 days · 4 nights / 33 days & 32 nights */
  durationLabel: string
  /**
   * Right-column chapter title shown once at the start of the overview.
   * When set, enables the Ecotone standard: left = eyebrow + durationLabel only;
   * right = chapterTitle + activity/blocks. Omit for legacy Family Discovery.
   */
  chapterTitle?: string
  heroImage: ExperienceDetailImage
  blocks: ExperienceDetailOverviewBlock[]
  /**
   * When set, the right column renders a compact accordion programme index
   * instead of editorial overview blocks (At a glance).
   */
  glanceIndex?: ExperienceDetailGlanceItem[]
}

/** One inclusions / exclusions line item (title + supporting description). */
export type ExperienceDetailInclusionItem = {
  id: string
  title: string
  description: string
}

/**
 * One lodge / stay option inside an accommodation group.
 * Prefer shared lodge identity (name, image, href) over duplicated copy.
 */
export type ExperienceDetailStayOption = {
  id: string
  name: string
  /**
   * Night badge on the card, e.g. “28 nights”.
   * Omit when nights are shown once at the stay-group level (alternative lodges).
   */
  nightBadge?: string
  pillText?: string
  meta: string
  chips?: string[]
  image: ExperienceDetailImage
  /** Lodge page href when a real lodge page exists. */
  ctaHref?: string
  ctaLabel?: string
  /** Programme-specific conditions (shared rooms, mosquito nets, etc.). */
  conditions?: string
}

/**
 * One accommodation stay: a single property, or alternatives within the same stay
 * (e.g. Cock of the Rock OR Manu Bio-Lodge — one night, subject to availability).
 */
export type ExperienceDetailStayGroup = {
  id: string
  /** Greater visual weight for the primary base when configured. */
  prominence?: 'primary' | 'standard'
  /** Numeric nights for this stay (sums to programme total). */
  nightCount: number
  nightLabel: string
  /** Optional group label, e.g. “Cloud forest”. */
  title?: string
  /** Shown when options are alternatives (not all included). */
  availabilityNote?: string
  options: ExperienceDetailStayOption[]
}

/**
 * Full-width “Where you'll stay” section — lodge cards without sticky left image.
 */
export type ExperienceDetailAccommodation = {
  title: string
  lead?: string
  /** e.g. “32 nights in total”. */
  totalNightsLabel?: string
  stays: ExperienceDetailStayGroup[]
}

/**
 * Structured inclusions section for Experience Detail.
 * Rendered full-width (no sticky day image) — programme-agnostic.
 */
export type ExperienceDetailInclusions = {
  /** Section heading, e.g. “What's included”. */
  title: string
  /** Optional supporting line under the heading. */
  lead?: string
  /** Left column heading (default: “Included”). */
  includedTitle?: string
  /** Right column heading (default: “Not included”). */
  excludedTitle?: string
  included: ExperienceDetailInclusionItem[]
  excluded: ExperienceDetailInclusionItem[]
}

/** One stop in an Experience Detail programme map legend (A–G, etc.). */
export type ExperienceDetailMapLocation = {
  /** Marker letter or short code, e.g. "A". */
  marker: string
  /** Compact primary name shown in the legend. */
  name: string
  /** Traveller-facing legend description (not a postal address). */
  detail?: string
  /** WGS84 latitude for the geographic basemap marker. */
  lat?: number
  /** WGS84 longitude for the geographic basemap marker. */
  lng?: number
  /**
   * Optional verified altitude (metres). Retained in the model for programme
   * context; not required in the visible legend.
   */
  altitudeM?: number
  /**
   * Optional verified place / geo label for authoring (e.g. station name).
   * Not shown in the traveller-facing legend.
   */
  placeLabel?: string
}

/**
 * Programme map — standalone practical section (basemap + compact legend).
 * Coordinates drive real cartography when a basemap provider is available;
 * no invented route geometry.
 */
export type ExperienceDetailProgrammeMap = {
  /** Section heading, e.g. “Where the programme runs”. */
  title: string
  /** Optional supporting line under the heading. */
  lead?: string
  /** Accessible label for the map region. */
  mapTitle?: string
  locations: ExperienceDetailMapLocation[]
}

/**
 * Flexible itinerary section rendered with the sticky left panel + scrolling column.
 * Backward compatible: classic Family Discovery days set `dayNumber` only.
 */
export type ExperienceDetailDay = {
  id: string
  /**
   * Single-day number for classic day sections (e.g. Day 1).
   * Optional when using `dayStart`/`dayEnd` or an authored non-day `eyebrow`/`navLabel`.
   */
  dayNumber?: number
  /** Inclusive start of a multi-day range (e.g. 3 for Days 3–4). */
  dayStart?: number
  /** Inclusive end of a multi-day range (e.g. 4 for Days 3–4). */
  dayEnd?: number
  /**
   * Left-panel panel title source when `chapterTitle` is set (no separate eyebrow).
   * When omitted:
   * - dayStart + dayEnd → “Days {start}–{end}”
   * - dayNumber → “Day {N}”
   * Legacy (no chapterTitle): rendered as a small uppercase eyebrow above `title`.
   */
  eyebrow?: string
  /**
   * Legacy left-panel narrative title, OR the right-column chapter title when
   * `chapterTitle` is omitted and the section still needs a heading string.
   * Prefer setting `chapterTitle` explicitly for Ecotone programmes.
   */
  title: string
  /**
   * Right-column chapter title shown once at the start of the section.
   * When set, enables the Ecotone standard:
   * - Left: panel title (eyebrow / day label) + panel subtitle (`intro`)
   * - Right: chapterTitle + activities
   * Omit for legacy Family Discovery (title stays on the left).
   */
  chapterTitle?: string
  /** Left-panel subtitle when using the Ecotone standard; legacy left intro line. */
  intro?: string
  /** Understated detail note at the bottom of the sticky day panel. */
  atmosphereNote?: string
  /**
   * Sticky left-panel image. Required for editorial day sections; omitted for
   * full-width practical/commercial sections (inclusions, practicalInfo, datesPricing, terms).
   */
  heroImage?: ExperienceDetailImage
  /**
   * Sticky nav label (independent of eyebrow/title).
   * When omitted, derived from day range / dayNumber / eyebrow / title.
   */
  navLabel?: string
  activities: ExperienceDetailActivity[]
  /**
   * Editorial blocks (same shape as Overview). Used for chapter-like sections
   * (projects, includes, rates, terms). Rendered after activities when both exist.
   */
  blocks?: ExperienceDetailOverviewBlock[]
  /**
   * Optional programme map — uses the editorial Day Section split with the
   * geographic basemap in the left sticky visual panel and the A–G legend
   * in the right editorial column (same composition as Projects / itinerary days).
   */
  programmeMap?: ExperienceDetailProgrammeMap
  /**
   * Structured inclusions / exclusions. When set, the section renders full-width
   * (no sticky left image) via ExperienceDetailInclusions.
   */
  inclusions?: ExperienceDetailInclusions
  /** “Where you'll stay” — full-width lodge / accommodation cards. */
  accommodation?: ExperienceDetailAccommodation
  /** Practical “Before you apply” groups — full-width, no sticky image. */
  practicalInfo?: ExperienceDetailPracticalInfo
  /** Combined dates & pricing — full-width commercial section. */
  datesPricing?: ExperienceDetailDatesPricing
  /** Terms accordion — full-width, default collapsed. */
  terms?: ExperienceDetailTermsPanel
}

/** One practical-info group (e.g. Who this is for). */
export type ExperienceDetailPracticalInfoGroup = {
  id: string
  title: string
  /** One or more paragraphs (joined with blank lines). */
  body: string
  /** Optional highlighted notes after the group body. */
  callouts?: ExperienceDetailCallout[]
}

export type ExperienceDetailPracticalInfo = {
  title: string
  lead?: string
  groups: ExperienceDetailPracticalInfoGroup[]
}

export type ExperienceDetailDatesPricingAddOn = {
  id: string
  title: string
  price?: string
  description: string
}

export type ExperienceDetailDepartureOption = {
  id: string
  /** Arrival / start date display, e.g. “25 Jan”. */
  arrival: string
  /** End of programme display, e.g. “26 Feb” or “28 Jan 2028”. */
  end: string
}

export type ExperienceDetailDatesPricing = {
  title: string
  lead?: string
  /** Small uppercase eyebrow above the fee (e.g. “4-week conservation programme”). */
  programmeLabel?: string
  priceLabel?: string
  price: string
  /** Under the fee, e.g. “Total price per participant”. */
  priceSubLabel?: string
  /**
   * `fixed` = programme fee with no “From” framing.
   * `from` = starting price (default for multi-rate programmes).
   */
  priceMode?: 'from' | 'fixed'
  durationLabel?: string
  duration: string
  depositLabel?: string
  deposit: string
  /** Optional supporting line under the deposit amount (programme-configurable). */
  depositNote?: string
  /** Short note under the booking CTA (e.g. “Booking and payment through WeTravel.”). */
  bookingProviderNote?: string
  addOns?: ExperienceDetailDatesPricingAddOn[]
  departuresHeading?: string
  departuresIntro?: string
  /** Column heading for arrival dates. */
  arrivalColumnLabel?: string
  /** Column heading for end-of-programme dates. */
  endColumnLabel?: string
  /**
   * Concise note under the schedule distinguishing scheduled dates from live availability.
   */
  scheduleNote?: string
  /**
   * @deprecated Prefer bookingProviderNote + scheduleNote. Kept for older content.
   */
  bookingNote?: string
  departures: ExperienceDetailDepartureOption[]
  bookingHref: string
  bookingLabel: string
  /** Extra in-page anchors preserved for compatibility (e.g. departures-2027, rates). */
  legacyAnchors?: string[]
}

export type ExperienceDetailTermsItem = {
  id: string
  title: string
  body: string
}

export type ExperienceDetailTermsPanel = {
  title: string
  lead?: string
  accordionAriaLabel?: string
  items: ExperienceDetailTermsItem[]
}

/** Optional grouped sticky nav — when omitted, flat Overview + day labels are used. */
export type ExperienceDetailNavChild = {
  id: string
  label: string
  href: string
}

export type ExperienceDetailNavGroup = {
  id: string
  label: string
  /** Primary destination when the group is clicked. */
  href: string
  /** Section ids that activate this primary item while scrolling. */
  sectionIds: string[]
  /** Secondary itinerary stages (dropdown / nested mobile list). */
  children?: ExperienceDetailNavChild[]
}

/** Left-panel eyebrow / panel-title source for a flexible section. */
export function experienceDetailSectionEyebrow(day: ExperienceDetailDay): string {
  const authored = day.eyebrow?.trim()
  if (authored) return authored
  if (day.dayStart != null && day.dayEnd != null) {
    return `Days ${day.dayStart}–${day.dayEnd}`
  }
  if (day.dayNumber != null) return `Day ${day.dayNumber}`
  return ''
}

/**
 * Ecotone standard: true when the section opts into panel title + chapter title
 * as independent fields (chapterTitle on the right).
 */
export function experienceDetailUsesChapterHierarchy(day: ExperienceDetailDay): boolean {
  return Boolean(day.chapterTitle?.trim())
}

/** Left sticky panel title (no uppercase eyebrow when chapter hierarchy is active). */
export function experienceDetailPanelTitle(day: ExperienceDetailDay): string {
  const panel = experienceDetailSectionEyebrow(day)
  if (panel) return panel
  return day.title
}

/** Left sticky panel subtitle. */
export function experienceDetailPanelSubtitle(day: ExperienceDetailDay): string {
  return day.intro?.trim() || ''
}

/** Right-column chapter title (once per section). */
export function experienceDetailChapterTitle(day: ExperienceDetailDay): string {
  return day.chapterTitle?.trim() || ''
}

/** Sticky nav label for a flexible section. */
export function experienceDetailSectionNavLabel(day: ExperienceDetailDay): string {
  const authored = day.navLabel?.trim()
  if (authored) return authored
  const eyebrow = experienceDetailSectionEyebrow(day)
  if (eyebrow) return eyebrow
  return day.title
}

/** Accessible heading text for a flexible section. */
export function experienceDetailSectionHeading(day: ExperienceDetailDay): string {
  const chapter = experienceDetailChapterTitle(day)
  const panel = experienceDetailPanelTitle(day)
  if (chapter) return panel ? `${panel}: ${chapter}` : chapter
  const eyebrow = experienceDetailSectionEyebrow(day)
  return eyebrow ? `${eyebrow}: ${day.title}` : day.title
}

export type ExperienceDetailDocument = {
  experienceName: string
  durationLabel: string
  locationLabel: string
  /** e.g. "For families" — shown in the intro facts row. */
  audienceLabel?: string
  intro: string
  /** Short emotional line under the title. */
  tagline?: string
  /** Hero subheading under duration (default: “Your journey, day by day”). */
  heroSubheading?: string
  /** Taxonomy pills shown in the hero (e.g. program, route, duration). */
  heroBadges?: string[]
  /** Breadcrumb route segment label (e.g. Manu Road). */
  breadcrumbRouteLabel?: string
  /** Breadcrumb parent experience segment (e.g. Family Discovery Quest 5D · 4N). */
  breadcrumbExperienceLabel?: string
  /** Immersive intro photograph. */
  introImage?: ExperienceDetailImage
  /** Optional hero video — when set, renders “Watch the video” beside See Availability. */
  videoUrl?: string
  /** Optional label for the hero video action (defaults to “Watch the video”). */
  videoLabel?: string
  /**
   * Primary hero CTA. When set (from Detail Page smartLink override), replaces the
   * default Plan Journey “See Availability” button. Label may come from ctaLabelOverride.
   */
  heroCta?: {
    label: string
    href: string
    openInNewTab?: boolean
    rel?: string
    bookingModal?: 'plan' | 'experience'
    bookingSummary?: ExperienceBookingSummary
  } | null
  /** Hero CTA label when destination is still the default Plan Journey modal. */
  heroCtaLabel?: string
  /** Parent experience landing URL. */
  parentExperienceHref?: string
  /** Parent experience name (used for “← {label}” back navigation). */
  parentExperienceLabel?: string
  /** Sticky product nav — same pattern as parent experience page. */
  pageNav?: SoqtapataPhase1PageNav
  /**
   * Optional grouped sticky nav (primary + itinerary children).
   * When omitted, flat Overview + section labels are used (Family Discovery).
   */
  navGroups?: ExperienceDetailNavGroup[]
  /** Optional booking summary for product nav Book CTA. */
  bookingSummary?: ExperienceBookingSummary | null
  /** Optional Overview chapter before Day 1. */
  overview?: ExperienceDetailOverview
  /** Optional second sticky editorial panel (e.g. At a glance programme summary). */
  atAGlance?: ExperienceDetailOverview
  days: ExperienceDetailDay[]
}
