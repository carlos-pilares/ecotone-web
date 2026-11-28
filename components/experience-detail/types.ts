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

export type ExperienceDetailCallout = {
  variant: ExperienceDetailCalloutVariant
  title?: string
  body: string
}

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

export type ExperienceDetailDay = {
  id: string
  dayNumber: number
  title: string
  intro?: string
  /** Understated detail note at the bottom of the sticky day panel. */
  atmosphereNote?: string
  heroImage: ExperienceDetailImage
  activities: ExperienceDetailActivity[]
}

/** Editorial block inside the Overview chapter (not a timed activity). */
export type ExperienceDetailOverviewBlock = {
  id: string
  /** Optional small label above the title. */
  eyebrow?: string
  title?: string
  contentBlocks?: ExperienceDetailContentBlock[]
  body?: string
  media?: ExperienceDetailMedia
  callout?: ExperienceDetailCallout
  callouts?: ExperienceDetailCallout[]
}

/** Chapter 0 — how the experience works, before Day 1. */
export type ExperienceDetailOverview = {
  id: string
  /** Left-panel eyebrow, e.g. Overview */
  eyebrow: string
  /** Left-panel main title, e.g. Family Discovery Quest */
  title: string
  /** Left-panel secondary line, e.g. 5 days · 4 nights */
  durationLabel: string
  heroImage: ExperienceDetailImage
  blocks: ExperienceDetailOverviewBlock[]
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
  /** Optional booking summary for product nav Book CTA. */
  bookingSummary?: ExperienceBookingSummary | null
  /** Optional Overview chapter before Day 1. */
  overview?: ExperienceDetailOverview
  days: ExperienceDetailDay[]
}
