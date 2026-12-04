import type {
  ExperienceDetailActivity,
  ExperienceDetailCallout,
  ExperienceDetailContentBlock,
  ExperienceDetailDocument,
  ExperienceDetailImage,
  ExperienceDetailMedia,
  ExperienceDetailOverviewBlock,
  ExperienceDetailPortableTextBlock,
  ExperienceDetailPortableTextSpan,
  ExperienceDetailRoutePoint,
} from '@/components/experience-detail/types'
import { cs, csHero, csPending } from './cs-detail-images'

/** WeTravel booking page (Conservation Season · MLC 4W). */
const BOOKING_URL =
  'https://www.wetravel.com/trips/conservation-season-mlc-4w-ecotone-4799330933'

/** Neutral development image slot — brief is authoring guidance only (empty slot). */
function slot(
  label: string,
  subject: string,
  role: 'dominant' | 'supporting' = 'dominant',
): ExperienceDetailImage {
  return {
    // Empty src = placeholder frame; MediaFrame fills with the slot SVG.
    src: '',
    alt: `${label} — ${subject}`,
    photographyBrief: `${label}\n${subject}${role === 'supporting' ? ' · supporting' : ''}`,
  }
}

function media(
  layout: ExperienceDetailMedia['layout'],
  images: ExperienceDetailImage[],
): ExperienceDetailMedia {
  return { layout, images }
}

/** Join paragraphs with the blank-line separator the renderers split on. */
function P(...paragraphs: string[]): string {
  return paragraphs.join('\n\n')
}

/** Portable-text paragraph blocks for interleaved contentBlocks. */
function textBlock(key: string, ...paragraphs: string[]): ExperienceDetailContentBlock {
  const body: ExperienceDetailPortableTextBlock[] = paragraphs
    .map((text) => text.trim())
    .filter(Boolean)
    .map((text, i) => ({
      _type: 'block',
      _key: `${key}-p${i}`,
      style: 'normal',
      markDefs: [],
      children: [{ _type: 'span', marks: [], text }],
    }))
  return { _type: 'text', _key: `${key}-text`, body }
}

/** One paragraph with verified WeTravel strong phrases marked. */
function textBlockStrong(
  key: string,
  text: string,
  strongPhrases: string[],
): ExperienceDetailContentBlock {
  const children: ExperienceDetailPortableTextSpan[] = []
  let remaining = text
  for (const phrase of strongPhrases) {
    const idx = remaining.indexOf(phrase)
    if (idx < 0) continue
    if (idx > 0) {
      children.push({ _type: 'span', marks: [], text: remaining.slice(0, idx) })
    }
    children.push({ _type: 'span', marks: ['strong'], text: phrase })
    remaining = remaining.slice(idx + phrase.length)
  }
  if (remaining) children.push({ _type: 'span', marks: [], text: remaining })
  if (!children.length) children.push({ _type: 'span', marks: [], text })
  return {
    _type: 'text',
    _key: `${key}-text`,
    body: [
      {
        _type: 'block',
        _key: `${key}-p0`,
        style: 'normal',
        markDefs: [],
        children,
      },
    ],
  }
}

function mediaBlock(
  key: string,
  layout: ExperienceDetailMedia['layout'],
  images: ExperienceDetailImage[],
): ExperienceDetailContentBlock {
  return { _type: 'media', _key: `${key}-media`, media: media(layout, images) }
}

function calloutBlock(key: string, callout: ExperienceDetailCallout): ExperienceDetailContentBlock {
  return { _type: 'callout', _key: `${key}-callout`, callout }
}

function info(body: string, title?: string): ExperienceDetailCallout {
  return { variant: 'info', body, ...(title ? { title } : {}) }
}

/** Green conservation / impact note (WeTravel green-50). */
function tip(body: string, title?: string): ExperienceDetailCallout {
  return { variant: 'tip', body, ...(title ? { title } : { title: 'Conservation impact' }) }
}

/** Amber / yellow condition note (WeTravel amber-50). */
function important(body: string, title?: string): ExperienceDetailCallout {
  return { variant: 'important', body, ...(title ? { title } : {}) }
}

/** Callout with strong emphasis on a leading sentence. */
function importantWithStrongLead(
  strongLead: string,
  rest: string,
  title?: string,
): ExperienceDetailCallout {
  const body = `${strongLead} ${rest}`.trim()
  return {
    variant: 'important',
    body,
    ...(title ? { title } : {}),
    bodyPortable: [
      {
        _type: 'block',
        _key: 'callout-rich',
        style: 'normal',
        markDefs: [],
        children: [
          { _type: 'span', marks: ['strong'], text: strongLead },
          { _type: 'span', marks: [], text: rest ? ` ${rest}` : '' },
        ],
      },
    ],
  }
}

/** Static activity (location / start / duration are optional meta). */
function st(
  id: string,
  title: string,
  body: string,
  extra: Partial<ExperienceDetailActivity> = {},
): ExperienceDetailActivity {
  return { id, kind: 'static', title, body, ...extra }
}

/** Movement activity (departure → arrival). */
function mv(
  id: string,
  title: string,
  body: string,
  departure: ExperienceDetailRoutePoint,
  arrival: ExperienceDetailRoutePoint,
  extra: Partial<ExperienceDetailActivity> = {},
): ExperienceDetailActivity {
  return { id, kind: 'transfer', title, body, departure, arrival, ...extra }
}

/** Editorial block (Overview / chapter sections). */
function blk(
  id: string,
  title: string,
  body: string,
  extra: Partial<ExperienceDetailOverviewBlock> = {},
): ExperienceDetailOverviewBlock {
  return { id, title, body, ...extra }
}

/** 2027 arrival → end of programme (from the WeTravel itinerary). */
const DEPARTURES_2027: { arrival: string; end: string }[] = [
  { arrival: '25 Jan', end: '26 Feb' },
  { arrival: '22 Feb', end: '26 Mar' },
  { arrival: '22 Mar', end: '23 Apr' },
  { arrival: '19 Apr', end: '21 May' },
  { arrival: '17 May', end: '18 Jun' },
  { arrival: '14 Jun', end: '16 Jul' },
  { arrival: '12 Jul', end: '13 Aug' },
  { arrival: '9 Aug', end: '10 Sep' },
  { arrival: '6 Sep', end: '8 Oct' },
  { arrival: '4 Oct', end: '5 Nov' },
  { arrival: '1 Nov', end: '3 Dec' },
  { arrival: '29 Nov', end: '31 Dec' },
  { arrival: '27 Dec', end: '28 Jan 2028' },
]

/**
 * Conservation Season · MLC 4W — detailed itinerary content transcribed from the
 * WeTravel product page (agent transcript 6bdbe1b3-0f08-4df2-852a-b7a124e6209d)
 * plus rates from the WeTravel packages JSON.
 *
 * Photography: Phase 06A.3 local originals by asset slot ID (CS-*).
 */
export const CONSERVATION_SEASON_DETAIL_DOC: ExperienceDetailDocument = {
  experienceName: 'Conservation Season',
  durationLabel: '33 days & 32 nights',
  locationLabel: 'Manu Learning Centre, Alto Madre de Dios, Peru',
  audienceLabel: 'Experiential Learning',
  parentExperienceHref: '/manu-field-crew-2027',
  parentExperienceLabel: 'Manu Field Crew 2027',
  heroBadges: ['Manu Field Crew 2027', 'Conservation Season', 'Experiential Learning'],
  breadcrumbRouteLabel: 'Manu Learning Centre',
  breadcrumbExperienceLabel: 'Conservation Season · MLC 4W',
  tagline: 'Four weeks inside a twenty-year regeneration experiment.',
  introImage: csHero(),
  intro:
    'Most conservation volunteering asks you to help with a demonstration. This programme asks you to add rows to a dataset.',
  heroCta: {
    label: 'See Availability',
    href: BOOKING_URL,
    openInNewTab: true,
    rel: 'noopener noreferrer',
  },
  pageNav: {
    leadName: 'Conservation Season',
    leadDays: '33D · 32N',
    fromAriaLabel: 'Programme fee US$2,600 per participant, US$520 initial deposit',
    fromLabel: 'From',
    fromNum: 'US$2,600',
    fromSub: 'US$520 initial deposit',
    priceMode: 'fixed',
    bookHref: BOOKING_URL,
    bookLabel: 'See Availability',
    // Sticky nav links come from navGroups (grouped) when present.
    links: [],
  },
  navGroups: [
    {
      id: 'nav-overview',
      label: 'Overview',
      href: '#overview',
      sectionIds: ['overview', 'at-a-glance'],
    },
    {
      id: 'nav-projects',
      label: 'Projects',
      href: '#the-projects',
      sectionIds: ['the-projects'],
    },
    {
      id: 'nav-itinerary',
      label: 'Programme',
      href: '#programme-map',
      // Stay nests under Programme: a standalone primary overflows at 1024px.
      sectionIds: [
        'programme-map',
        'day-1',
        'day-2',
        'days-3-4',
        'days-5-9',
        'days-10-31',
        'special-shintuya',
        'addon-romero',
        'day-32',
        'day-33',
        'where-youll-stay',
      ],
      children: [
        { id: 'programme-map', label: 'Programme map', href: '#programme-map' },
        { id: 'day-1', label: 'Day 1', href: '#day-1' },
        { id: 'day-2', label: 'Day 2', href: '#day-2' },
        { id: 'days-3-4', label: 'Days 3–4', href: '#days-3-4' },
        { id: 'days-5-9', label: 'Days 5–9', href: '#days-5-9' },
        { id: 'days-10-31', label: 'Days 10–31', href: '#days-10-31' },
        { id: 'special-shintuya', label: 'Shintuya', href: '#special-shintuya' },
        { id: 'addon-romero', label: 'Romero', href: '#addon-romero' },
        { id: 'day-32', label: 'Day 32', href: '#day-32' },
        { id: 'day-33', label: 'Day 33', href: '#day-33' },
        { id: 'where-youll-stay', label: 'Stay', href: '#where-youll-stay' },
      ],
    },
    {
      id: 'nav-inclusions',
      label: 'Inclusions',
      href: '#whats-included',
      sectionIds: ['whats-included'],
    },
    {
      id: 'nav-before',
      label: 'Before you apply',
      href: '#good-to-know',
      sectionIds: ['good-to-know'],
    },
    {
      id: 'nav-dates',
      label: 'Dates & pricing',
      href: '#dates-pricing',
      sectionIds: ['dates-pricing'],
    },
    {
      id: 'nav-terms',
      label: 'Terms',
      href: '#terms',
      sectionIds: ['terms'],
    },
  ],
  overview: {
    id: 'overview',
    eyebrow: 'Overview',
    title: 'Overview',
    chapterTitle:
      'Manu Field Crew 2027 · Conservation Season · Manu Learning Centre | Experiential Learning',
    durationLabel: '33 days & 32 nights (all inclusive)',
    heroImage: cs('CS-OV-PANEL-01'),
    blocks: [
      {
        id: 'overview-twenty-year-experiment',
        title: 'Inside a Twenty-Year Experiment',
        contentBlocks: [
          textBlock(
            'overview-experiment-1',
            'Most conservation volunteering asks you to help with a demonstration. This programme asks you to add rows to a dataset.',
          ),
          textBlockStrong(
            'overview-experiment-2',
            'The Manu Learning Centre protects 643 hectares in the buffer zone of the Manu Biosphere Reserve, and almost all of it is regenerating forest — land that was cleared, abandoned, and measured continuously ever since. That measurement is the point. It lets the station answer, with evidence rather than assertion, the question most of conservation can only assert: does cut Amazon forest come back, which species return, in what order, and how long does each one take.',
            ['regenerating'],
          ),
          textBlock(
            'overview-experiment-3',
            'The reserve currently holds around 80% of the species found in comparable undisturbed primary reserves, across three measured forest types — completely cleared, partially cleared and selectively logged, all regenerating. Volunteers are trained and then put to work inside that time series.',
          ),
        ],
      },
      {
        id: 'overview-four-weeks',
        title: 'What 4 Weeks Buy',
        contentBlocks: [
          textBlock(
            'overview-four-weeks-1',
            'Four weeks is where the shift happens. Somewhere in the third week the method stops being instructions and becomes habit, and that is when volunteers stop being visitors: they know the trails, they know which camera has a battery problem, and they run a survey on their own.',
          ),
          textBlock(
            'overview-four-weeks-2',
            'The shape is the same at every length. Two nights in Cusco, the crossing, and then 28 nights at the station. The first week is arrival, mandatory first aid training and project training; the rest is the work.',
          ),
          textBlockStrong(
            'overview-four-weeks-3',
            'And the work repeats. The same transects at the same hour, the same traps, the same forms. That repetition is not a flaw in the design — it is what makes the data worth anything, and it is the honest reason this is a placement rather than a trip. Sundays are off, for everyone including the permanent team.',
            ['And the work repeats.'],
          ),
          calloutBlock(
            'overview-four-weeks-tip',
            tip(
              '100% of profits from tourism, volunteering and expeditions fund the conservation and community projects described here.',
            ),
          ),
        ],
      },
    ],
  },
  atAGlance: {
    id: 'at-a-glance',
    eyebrow: 'At a glance',
    title: 'Programme summary',
    durationLabel: '',
    heroImage: cs('CS-OV-PANEL-02'),
    blocks: [],
    glanceIndex: [
      {
        id: 'glance-overview',
        title: 'Overview',
        href: '#overview',
        children: [
          {
            id: 'g-ov-experiment',
            title: 'Inside a Twenty-Year Experiment',
            href: '#overview-twenty-year-experiment',
          },
          { id: 'g-ov-four-weeks', title: 'What 4 Weeks Buy', href: '#overview-four-weeks' },
        ],
      },
      {
        id: 'glance-projects',
        title: 'The Projects',
        href: '#the-projects',
        children: [
          { id: 'g-projects-question', title: 'The Question Behind the Work', href: '#projects-question' },
          { id: 'g-projects-clay', title: 'Mascoitania Parrot and Macaw Clay Lick', href: '#projects-clay-lick' },
          { id: 'g-projects-tilt', title: 'TILT — Terrestrial In-Line Transects', href: '#projects-tilt' },
          { id: 'g-projects-butterflies', title: 'Butterfly Monitoring Across Regeneration Stages', href: '#projects-butterflies' },
          { id: 'g-projects-herps', title: 'Amphibian and Reptile Monitoring', href: '#projects-herps' },
          { id: 'g-projects-biogarden', title: 'Biogarden Research', href: '#projects-biogarden-research' },
          { id: 'g-projects-community', title: 'Sustainable Community Initiatives', href: '#projects-community' },
          { id: 'g-projects-families', title: 'Biogardens with Local Families', href: '#projects-biogardens-families' },
          { id: 'g-projects-agro', title: 'Agroforestry', href: '#projects-agroforestry' },
          { id: 'g-projects-teachers', title: 'Teaching the Teachers of the Future', href: '#projects-teachers' },
          { id: 'g-projects-allocation', title: 'How Projects Are Allocated', href: '#projects-allocation' },
        ],
      },
      { id: 'glance-map', title: 'Map', href: '#programme-map' },
      {
        id: 'glance-day-1',
        title: 'Day 1',
        href: '#day-1',
        children: [
          { id: 'g-d1-airport', title: 'Airport Collection', href: '#d1-airport-collection' },
          { id: 'g-d1-hostel', title: 'Hostel in Cusco', href: '#d1-hostel-cusco' },
        ],
      },
      {
        id: 'glance-day-2',
        title: 'Day 2',
        href: '#day-2',
        children: [
          { id: 'g-d2-briefing', title: 'Programme Briefing', href: '#d2-briefing' },
          { id: 'g-d2-cusco', title: 'Getting to Know Cusco', href: '#d2-getting-to-know-cusco' },
          { id: 'g-d2-lunch', title: 'The Last Lunch in the City', href: '#d2-last-lunch' },
          { id: 'g-d2-kit', title: 'Equipment and Kit Check', href: '#d2-kit-check' },
        ],
      },
      {
        id: 'glance-days-3-4',
        title: 'Days 3–4',
        href: '#days-3-4',
        children: [
          { id: 'g-d3-leaving', title: 'Leaving Cusco at Five', href: '#d3-leaving-cusco' },
          { id: 'g-d3-acjanaco', title: 'Picnic Breakfast at Acjanaco', href: '#d3-acjanaco-breakfast' },
          { id: 'g-d3-bear', title: 'The Bear Centre at Wayqecha', href: '#d3-bear-centre' },
          { id: 'g-d3-canopy', title: 'Canopy Walkway and the Cloud Catcher', href: '#d3-canopy-walkway' },
          { id: 'g-d3-lunch', title: 'Lunch at Wayqecha', href: '#d3-lunch-wayqecha' },
          { id: 'g-d3-road', title: 'Down the Manu Road', href: '#d3-down-manu-road' },
          { id: 'g-d3-lek', title: 'The Cock-of-the-Rock Lek at Four', href: '#d3-cock-of-the-rock-lek' },
          { id: 'g-d3-night', title: 'Night in the Cloud Forest', href: '#d3-night-cloud-forest' },
          { id: 'g-d4-birding', title: 'Day 4 · Early Morning Birding', href: '#d4-early-birding' },
          { id: 'g-d4-oroya', title: 'The Oroya and the Laboratory', href: '#d4-oroya-laboratory' },
          { id: 'g-d4-downstream', title: 'Downstream to the Station', href: '#d4-downstream-station' },
          { id: 'g-d4-lunch', title: 'Lunch at the Station', href: '#d4-lunch-station' },
          { id: 'g-d4-orient', title: 'Orientation and Sign-On', href: '#d4-orientation-sign-on' },
          { id: 'g-d4-overnight', title: 'Overnight at the Manu Learning Centre', href: '#d4-overnight-mlc' },
        ],
      },
      {
        id: 'glance-days-5-9',
        title: 'Days 5–9',
        href: '#days-5-9',
        children: [
          { id: 'g-d5-efr', title: 'Day 5 · Emergency First Response', href: '#d5-emergency-first-response' },
          { id: 'g-d6-station', title: 'Day 6 · How the Station Runs Itself', href: '#d6-station-runs-itself' },
          { id: 'g-d7-sunday', title: 'Day 7 · The First Sunday', href: '#d7-first-sunday' },
          { id: 'g-d8-method', title: 'Day 8 · Learning the Method', href: '#d8-learning-the-method' },
          { id: 'g-d9-community', title: 'Day 9 · The Community Side, and Choosing Your Projects', href: '#d9-community-and-projects' },
        ],
      },
      {
        id: 'glance-days-10-31',
        title: 'Days 10–31',
        href: '#days-10-31',
        children: [
          { id: 'g-d10-weeks', title: 'How the Weeks Run', href: '#d10-how-the-weeks-run' },
          { id: 'g-d10-machuwasi', title: 'Machuwasi', href: '#d10-machuwasi' },
          { id: 'g-d10-build', title: 'What the Weeks Build On', href: '#d10-what-weeks-build-on' },
          { id: 'g-d10-repeats', title: 'It Repeats, and That Is the Point', href: '#d10-it-repeats' },
          { id: 'g-d10-overnight', title: 'Overnight at Manu Learning Centre', href: '#d10-overnight-mlc' },
        ],
      },
      {
        id: 'glance-shintuya',
        title: 'Special · Shintuya',
        href: '#special-shintuya',
        children: [
          { id: 'g-shintuya', title: 'Shintuya Hot Springs and Waterfall', href: '#special-shintuya-hot-springs' },
        ],
      },
      {
        id: 'glance-romero',
        title: 'Add-on · Romero',
        href: '#addon-romero',
        children: [
          { id: 'g-romero-why', title: 'Why the Core Is Worth the Add-On', href: '#romero-why-the-core' },
          { id: 'g-romero-up', title: 'Up the Manu, Past Limonal', href: '#romero-up-the-manu' },
          { id: 'g-romero-cocha', title: 'Cocha Salvador and the Giant Otters', href: '#romero-cocha-salvador' },
          { id: 'g-romero-trails', title: 'Trails, Beaches and the Quietest Nights', href: '#romero-trails-beaches' },
          { id: 'g-romero-nights', title: 'Three Nights at Refugio Romero', href: '#romero-three-nights' },
          { id: 'g-romero-how', title: 'How the Extension Works', href: '#romero-how-extension-works' },
        ],
      },
      {
        id: 'glance-day-32',
        title: 'Day 32',
        href: '#day-32',
        children: [
          { id: 'g-d32-journey', title: 'One Last Journey Through Manu', href: '#d32-last-journey' },
          { id: 'g-d32-hostel', title: 'Hostel in Cusco', href: '#d32-hostel-cusco' },
        ],
      },
      {
        id: 'glance-day-33',
        title: 'Day 33',
        href: '#day-33',
        children: [
          { id: 'g-d33-sign', title: 'Sign Out', href: '#d33-sign-out' },
          { id: 'g-d33-leave', title: 'What You Leave With', href: '#d33-what-you-leave-with' },
        ],
      },
      { id: 'glance-stay', title: "Where you'll stay", href: '#where-youll-stay' },
      { id: 'glance-included', title: "What's included", href: '#whats-included' },
      { id: 'glance-before', title: 'Before you apply', href: '#good-to-know' },
      { id: 'glance-dates', title: 'Dates & pricing', href: '#dates-pricing' },
      { id: 'glance-terms', title: 'Terms', href: '#terms' },
    ],
  },
  days: [
    // ── The Projects ────────────────────────────────────────────────────────
    {
      id: 'the-projects',
      eyebrow: 'The Projects',
      navLabel: 'The Projects',
      title: 'Research and Community Initiatives',
      chapterTitle: 'Research and Community Initiatives',
      intro: 'What volunteers actually work on',
      heroImage: cs('CS-PR-PANEL'),
      activities: [],
      blocks: [
        {
          id: 'projects-question',
          title: 'The Question Behind the Work',
          contentBlocks: [
            textBlockStrong(
              'projects-question-1',
              'Everything a volunteer does here answers one question, and it is a question the station is unusually well placed to answer: what happens when a cleared patch of rainforest is left alone?',
              ['what happens when a cleared patch of rainforest is left alone?'],
            ),
            textBlockStrong(
              'projects-question-2',
              "The reserve's 643 hectares fall into three measured categories — completely cleared and regenerating, partially cleared and regenerating, and selectively logged and now regenerating. Comparing them over twenty years is what produces findings like this one: the reserve currently holds around 80% of the species found in geographically comparable reserves of undisturbed primary forest, and mammal diversity is the same in selectively logged and partially cleared forest.",
              [
                '80% of the species found in geographically comparable reserves of undisturbed primary forest',
              ],
            ),
            textBlock(
              'projects-question-3',
              'Regenerating forests are usually left out of conservation planning, which focuses on primary forest. Since more than two thirds of the world\'s rainforest has been disturbed, that omission matters. The long-term series also gives a baseline against which new survey techniques can be tested.',
            ),
          ],
        },
        blk(
          'projects-clay-lick',
          'Mascoitania Parrot and Macaw Clay Lick',
          P(
            'Volunteers reach a river island before dawn to record the number and activity of parrots and macaws at the clay lick, and any observed tourist impact.',
            'The blue-headed macaw is listed as Vulnerable on the IUCN Red List, and the counts here show its numbers at this lick falling as visitor numbers rise. A new blind is built each year, and the project also produces interpretive material for guides and visitors about the pressures this flagship species faces.',
          ),
          {
            media: media('carousel', [
              cs('CS-PR-IMG-01'),
              cs('CS-PR-IMG-02'),
              cs('CS-PR-IMG-03'),
            ]),
          },
        ),
        blk(
          'projects-tilt',
          'TILT — Terrestrial In-Line Transects',
          '',
          {
            contentBlocks: [
              textBlock(
                'projects-tilt',
                'Bird and mammal transects walked across all three forest types. Many of the larger mammals recorded have home ranges far bigger than the reserve, which raises the question the transects are really testing: whether this land is functioning as a corridor between Manu National Park and the Amarakaeri Communal Reserve.',
                'If it is, a regenerating 643 hectares is worth considerably more than its size suggests. Future work may compare arboreal camera traps against the terrestrial transect record.',
              ),
              mediaBlock('projects-tilt-04', 'single', [cs('CS-PR-IMG-04')]),
              mediaBlock('projects-tilt-05-06', 'grid', [cs('CS-PR-IMG-05'), cs('CS-PR-IMG-06')]),
            ],
          },
        ),
        blk(
          'projects-butterflies',
          'Butterfly Monitoring Across Regeneration Stages',
          P(
            'More than 550 butterfly species are known from the reserve. Volunteers set baited traps, identify the catch and log species new to the list, which is still growing.',
            'Butterflies are both pollinators and bio-indicators, and their larvae have highly specialised diets — so the species present in each forest type say something precise about the vegetation that is coming back. The project is also producing a field guide for visitors.',
          ),
          {
            // Composition 4 — first of four consecutive large
            media: media('single', [cs('CS-PR-IMG-07')]),
          },
        ),
        {
          id: 'projects-herps',
          title: 'Amphibian and Reptile Monitoring',
          contentBlocks: [
            textBlock(
              'projects-herps-1',
              'Amphibians have thin skin used for gas exchange, which makes them acutely sensitive to pollutants and to changes in temperature and humidity. They register change before anything else does, and that is why they are the sharpest available measure of how much conservation value regenerating forest actually holds. Reptiles are badly understudied, so every record counts.',
            ),
            textBlockStrong(
              'projects-herps-2',
              'Two methods run in each forest type. Visual encounter surveys along 100-metre night transects pick up arboreal species. Pitfall traps — four buckets sunk into the ground, divided by a plastic wall — catch the leaf-litter and soil species that transects miss. Animals are brought back to be identified, weighed and measured, then returned to where they were found the next day.',
              ['Visual encounter surveys', 'Pitfall traps'],
            ),
            textBlock(
              'projects-herps-3',
              "The programme's herpetology work described a frog new to science in 2013, Ameerega shihuemoy.",
            ),
            mediaBlock('projects-herps-08', 'single', [cs('CS-PR-IMG-08')]),
          ],
        },
        blk(
          'projects-biogarden-research',
          'Biogarden Research',
          P(
            'The station biogarden is a research plot before it is a kitchen garden: the question is which methods give the greatest yield of fruit and vegetables in the smallest growing space.',
            'Volunteers tend it, and everything grown is weighed, measured and then used by the station kitchen. The results go to the community team, who apply them in the biogardens they build with local families.',
          ),
          {
            media: media('single', [cs('CS-PR-IMG-09')]),
          },
        ),
        blk(
          'projects-community',
          'Sustainable Community Initiatives',
          'The second half of the work, and the half that decides whether the first half lasts. The families here face poverty and little access to higher education, which pushes people into illegal logging, slash-and-burn and mining — dangerous, unhealthy and poorly paid work that also destroys the forest. These projects exist to build the alternatives.',
          {
            media: media('single', [cs('CS-PR-IMG-10')]),
          },
        ),
        blk(
          'projects-biogardens-families',
          'Biogardens with Local Families',
          P(
            'Built with local mothers, to address malnutrition and to replace vegetables trucked in from Cusco — which arrive sporadically, in poor condition, after eight hours of dusty road. A biogarden gives a family fresh produce year-round in its own backyard, and surplus to sell.',
            'The programme provides materials, labour, technical assistance, maintenance visits and workshops on pests and disease. More than fifty family biogardens and six institutional ones have been built so far. The reason participants most often give for wanting one is not nutrition or income: it is what it does for the household.',
          ),
          {
            // Composition 5 — two small side by side
            media: media('grid', [cs('CS-PR-IMG-11'), cs('CS-PR-IMG-12')]),
          },
        ),
        {
          id: 'projects-agroforestry',
          title: 'Agroforestry',
          contentBlocks: [
            textBlock(
              'projects-agro-1',
              'Over 50,000 trees planted across more than 60 hectares, integrating timber species with banana crops. Bananas give short-term income; fast and slow-growing commercial timber gives medium and long-term income, harvested in rotation while a canopy re-forms over the plot.',
            ),
            textBlockStrong(
              'projects-agro-2',
              'It is a working alternative to illegal logging and to slash-and-burn, and it is becoming the first carbon-credit programme of its kind in Peru',
              ['first carbon-credit programme of its kind in Peru'],
            ),
            mediaBlock('projects-agro-13-14', 'grid', [cs('CS-PR-IMG-13'), cs('CS-PR-IMG-14')]),
          ],
        },
        blk(
          'projects-teachers',
          'Teaching the Teachers of the Future',
          P(
            'Local students live in one of the most biodiverse places on Earth and rarely get to enter the forest, because most of it is private or protected. This programme brings them in: ten fixed dates a year, around 100 students and 20 teachers, free of charge.',
            'Volunteers and interns assist the staff on these visits. The reasoning is long-range — the students who spend a day doing conservation research are the community members and local leaders who will be making environmental decisions in twenty years.',
          ),
          {
            // Composition 7 — single large
            media: media('single', [cs('CS-PR-IMG-15')]),
          },
        ),
        blk(
          'projects-allocation',
          'How Projects Are Allocated',
          P(
            'Allocation is agreed with a supervisor on Day 9, once the training is done and the station has seen how each volunteer works in the field.',
            'It is a conversation rather than an assignment. Some people arrive knowing they want herpetology; others discover halfway through that the butterfly transects suit them better than anything they expected. Projects rotate through the placement, so most volunteers end up working across several rather than one, and the longer placements cover almost all of them.',
            'What does not rotate is the standard. Whatever project a volunteer is on that week, the data goes into the same time series as everyone else\'s, under the same protocol, and gets used.',
          ),
          {
            callout: tip(
              "100% of profits from tourism, volunteering and expeditions fund the running of these projects. Community work is delivered by local staff who are employed for it, not replaced by volunteers — which is why it is a smaller share of a volunteer's time than the research is.",
            ),
          },
        ),
      ],
    },

    // ── Programme map (editorial split — map in left visual panel) ──────────
    {
      id: 'programme-map',
      navLabel: 'Map',
      title: 'Where the programme runs',
      activities: [],
      programmeMap: {
        title: 'Where the programme runs',
        lead:
          "From the high Andes of Cusco to the Amazon rainforest of Manu, following one of Peru's most remarkable ecological gradients.",
        mapTitle: 'Conservation Season programme locations',
        // Coordinates from the original WeTravel Google Static Map URL.
        // Preliminary Nominatim cross-check (Nov 2026) retained for geographic
        // content review — not treated as fully verified for all markers.
        // D is a single overnight point on the Manu Road — not both lodge footprints.
        locations: [
          {
            marker: 'A',
            name: 'Cusco',
            detail: 'Arrival, acclimatisation and programme orientation in the Andes.',
            lat: -13.53195,
            lng: -71.967463,
            altitudeM: 3400,
            placeLabel: 'Cusco, Peru',
          },
          {
            marker: 'B',
            name: 'Acjanaco',
            detail: 'Crossing the Andean pass into the Manu region.',
            lat: -13.1958,
            lng: -71.621,
            altitudeM: 3500,
            placeLabel: 'Acjanaco Ranger Station, Manu National Park',
          },
          {
            marker: 'C',
            name: 'Wayqecha',
            detail: 'Cloud forest research, the Bear Centre and canopy walkway.',
            lat: -13.175,
            lng: -71.591,
            altitudeM: 2900,
            placeLabel: 'Wayqecha Biological Station, Kosñipata',
          },
          {
            marker: 'D',
            name: 'Cloud forest overnight',
            detail:
              'One night along the Manu Road, at Cock of the Rock Lodge or Manu Bio-Lodge.',
            lat: -13.0555,
            lng: -71.5458,
            placeLabel: 'Manu Road cloud-forest overnight (WeTravel programme point)',
          },
          {
            marker: 'E',
            name: 'Manu Learning Centre',
            detail: 'Your conservation research base for 28 nights.',
            lat: -12.7889,
            lng: -71.3925,
            placeLabel: 'Manu Learning Centre, Alto Madre de Dios',
          },
          {
            marker: 'F',
            name: 'Machuwasi wetland',
            detail: 'Community-led conservation and wildlife observation.',
            lat: -12.8297,
            lng: -71.3773,
            placeLabel: 'Machuwasi Wetland, Salvación',
          },
          {
            marker: 'G',
            name: 'Shintuya',
            detail: 'Waterfall and hot springs excursion.',
            lat: -12.6688433,
            lng: -71.2692064,
            placeLabel: 'Shintuya, Madre de Dios',
          },
        ],
      },
    },

    // ── Day 1 ───────────────────────────────────────────────────────────────
    {
      id: 'day-1',
      dayNumber: 1,
      title: 'Settling into the Andes',
      chapterTitle: 'Settling into the Andes',
      intro: 'Arrival in Cusco',
      heroImage: cs('CS-D01-PANEL'),
      activities: [
        st(
          'd1-airport-collection',
          'Airport Collection',
          '',
          {
            contentBlocks: [
              textBlock(
                'd1-airport-1',
                'We meet volunteers at Cusco airport and transfer them to the programme hostel, working from the flight details sent in advance. We get in touch beforehand to confirm the pick-up, because arrivals are usually grouped — several volunteers tend to land the same morning and travel in together.',
                'Cusco sits at 3,400 metres and the rest of the day is deliberately empty. Altitude is the one thing on this programme that cannot be rushed, and everything from Day 3 onwards assumes the body has had two nights to adjust.',
              ),
              mediaBlock('d1-airport-img', 'single', [cs('CS-D01-IMG-01')]),
              calloutBlock(
                'd1-airport-transfer',
                importantWithStrongLead(
                  'The airport transfer applies only when the flight arrives on Day 1.',
                  'Coming to Cusco earlier is a good idea and we encourage it, but volunteers who do make their own way to the hostel and join the group there.',
                ),
              ),
            ],
          },
        ),
        st(
          'd1-hostel-cusco',
          'Hostel in Cusco',
          P(
            "Shared accommodation in central Cusco, a few minutes' walk from the main square and from the shops that sell whatever is still missing from the kit list.",
            'Rooms are shared with the people the volunteer is about to spend the next weeks alongside, and that is deliberate. The crew starts forming here, two nights before anyone sees the forest, over the ordinary business of finding a laundry and working out who snores. By the time the vehicle leaves on Day 3 it is already a group rather than a list of names, which matters more than it sounds when the same people are sharing a kitchen rota a thousand kilometres away.',
          ),
          {
            tone: 'warm',
            location: 'Cusco, Peru',
            checkInTime: '14:00 hs',
            callout: { variant: 'included', body: 'Included on Days 1, 2 and the last night of the programme.' },
            media: media('single', [cs('CS-D01-IMG-02')]),
          },
        ),
      ],
    },

    // ── Day 2 ───────────────────────────────────────────────────────────────
    {
      id: 'day-2',
      dayNumber: 2,
      title: 'Where the Cohort Starts',
      chapterTitle: 'Where the Cohort Starts',
      intro: 'Orientation in Cusco',
      heroImage: cs('CS-D02-PANEL'),
      activities: [
        st(
          'd2-briefing',
          'Programme Briefing',
          P(
            'The formal briefing, and the first time the whole cohort is in one room. The programme leaders introduce themselves and the work, and everyone goes round — where they have come from, what they studied, what they want out of the placement. Most of the people in that room are the ones a volunteer will be walking a transect with at six in the morning three weeks from now.',
            'Then the detail, properly and without rushing: what the station is and what is measured there, how the rota works, what a day actually looks like, what the projects need this month, safety, health, communications, and what is expected of a volunteer. Everything that gets assumed from Day 4 onwards is said here, which is why the session is long and why the questions are the point of it.',
          ),
          {
            media: media('single', [cs('CS-D02-IMG-01')]),
          },
        ),
        st(
          'd2-getting-to-know-cusco',
          'Getting to Know Cusco',
          P(
            'A gentle walk through the old city with a local guide. Cusco was the capital of the Inca empire and is still one of the most important cities in Peru — it would be a strange thing to pass through it on the way to the Amazon without looking at it properly.',
            'The pace is deliberately easy. This is only the second day at 3,400 metres and the body is still adjusting. What the walk gives, beyond the stonework and the squares, is the frame for everything downstream: the Andes and the Amazon are one system, and the people who live across both have been managing that relationship for a very long time.',
          ),
          {
            location: 'Cusco, Peru',
            startTime: '11:00 hs',
            duration: '2 hours',
            media: media('single', [cs('CS-D02-IMG-02')]),
          },
        ),
        st(
          'd2-last-lunch',
          'The Last Lunch in the City',
          P(
            'The group eats together before anything else happens. It is the last meal chosen from a menu, and the last one that is not communal — from tomorrow every meal is at the station table, with whoever is there.',
            'In practice it is also where the cohort stops being a list of names. A farewell to the city, and the start of the other thing.',
          ),
          { tone: 'warm', location: 'Cusco, Peru', startTime: '13:30 hs' },
        ),
        st(
          'd2-kit-check',
          'Equipment and Kit Check',
          P(
            'The kit list goes out well in advance, and there is always something missing from it — a head torch, a dry bag, a second pair of quick-dry trousers, batteries that actually hold charge.',
            'Cusco sells all of it within a few streets of the hostel, at a fraction of what the same thing costs in Europe or North America, and the afternoon is set aside for exactly that. A member of the team goes along and checks what people have bought, which saves the classic mistakes: cotton socks, a torch with no spare batteries, boots bought a size too small.',
            'Everything needed for the placement is sorted today, so the forest half of the programme can start without anyone improvising.',
          ),
        ),
        st(
          'd2-hostel-cusco',
          'Hostel in Cusco',
          P(
            'Second and last night in the city before the descent.',
            'The vehicle leaves before five, so bags are packed tonight and the box breakfast is arranged with the hostel before bed. Most people sleep badly out of anticipation rather than altitude, which by now has stopped being a problem. Tomorrow the programme crosses from 3,400 metres to 400 in a single day.',
          ),
          { tone: 'warm', location: 'Cusco, Peru', checkOutTime: '04:30 hs' },
        ),
      ],
    },

    // ── Days 3–4 ────────────────────────────────────────────────────────────
    {
      id: 'days-3-4',
      dayStart: 3,
      dayEnd: 4,
      navLabel: 'Days 3–4',
      title: 'Cusco to the Manu Learning Centre',
      chapterTitle: 'Cusco to the Manu Learning Centre',
      intro: 'A Day and a Half, and Three Thousand Metres',
      heroImage: cs('CS-D03-04-PANEL'),
      activities: [
        mv(
          'd3-leaving-cusco',
          'Leaving Cusco at Five',
          P(
            'Pick-up at 04:30 and away by five, on the same schedule the tourism departures run. Breakfast is a box the hotel prepares — volunteers arrange it the night before, and it is the first small piece of self-management the programme asks for.',
            'The road climbs out of the city and crosses the high Andes, with stops at Oropesa and at Paucartambo before the last pull to the pass.',
          ),
          { label: 'Cusco, Peru', time: '05:00 hs' },
          { label: 'Acjanaco Ranger Station' },
          {
            callout: important(
              'Volunteers arrange their own box breakfast with the hotel on the evening of Day 2.',
            ),
          },
        ),
        st(
          'd3-acjanaco-breakfast',
          'Picnic Breakfast at Acjanaco',
          '',
          {
            tone: 'warm',
            location: 'Acjanaco Ranger Station',
            startTime: '09:00 hs',
            contentBlocks: [
              textBlock(
                'd3-acjanaco-1',
                'The control post at Acjanaco, at 3,500 metres, is the formal entrance to Manu National Park and the top of the gradient. Breakfast is served here, in elfin forest and moving cloud, with the whole descent still ahead.',
              ),
              mediaBlock('d3-acjanaco-img-01', 'single', [cs('CS-D03-04-IMG-01')]),
              textBlock(
                'd3-acjanaco-2',
                'It is the only point in the entire placement above the treeline, and it looks it: twisted stunted trees hung with moss, grassland running up to the ridgeline, and the valley on the far side filled with cloud that will not clear all morning. The park rangers register the group here — the first of several points where somebody writes down who is going in.',
                'Worth standing in the cold for ten minutes before getting back in the vehicle. Nothing after this is open country.',
              ),
              mediaBlock('d3-acjanaco-img-02', 'single', [cs('CS-D03-04-IMG-02')]),
            ],
          },
        ),
        st(
          'd3-bear-centre',
          'The Bear Centre at Wayqecha',
          P(
            'The Andean bear is the only bear in South America, it is threatened, and almost nobody ever sees one. The Interpretation Centre at Wayqecha exists to explain how you study an animal on those terms: camera-trap records, sign, scat, hair caught on bark, and years of patience.',
            'It is the first look at the kind of work the volunteers are about to be trained in, and it lands better here than it would in a classroom — the forest the bear uses starts at the door.',
          ),
          {
            location: 'Wayqecha Bear Centre',
            startTime: '11:15 hs',
            duration: '45 minutes',
            // Composition 2 — two small side by side
            media: media('grid', [cs('CS-D03-04-IMG-03'), cs('CS-D03-04-IMG-04')]),
          },
        ),
        st(
          'd3-canopy-walkway',
          'Canopy Walkway and the Cloud Catcher',
          '',
          {
            tone: 'heroic',
            location: 'Wayqecha Conservation Area',
            startTime: '12:00 hs',
            duration: '1 hour',
            contentBlocks: [
              textBlock(
                'd3-canopy-1',
                'A walkway strung across the mountainside, high enough to put the group inside a layer of forest that is heard constantly from the ground and seen almost never. Mosses, bromeliads and epiphytes are stacked on every branch, and the cloud moves through them while you stand there.',
              ),
              textBlockStrong(
                'd3-canopy-2',
                'Alongside it runs the Cloud Catcher Experiment: an open-air laboratory measuring how much water this forest takes directly from the air rather than from the soil. That is the number that matters, because a warming climate lifts the cloud base — and a cloud forest that stops being inside the cloud stops being a cloud forest. It is the clearest place on the whole route to see what climate change actually does to a specific ecosystem, rather than in the abstract.',
                ['directly from the air'],
              ),
              mediaBlock('d3-canopy-img', 'single', [cs('CS-D03-04-IMG-05')]),
            ],
          },
        ),
        st(
          'd3-lunch-wayqecha',
          'Lunch at Wayqecha',
          P(
            'Lunch at the station, 2,900 metres up, with the Kosñipata valley filling and emptying with cloud below the terrace. The Wayqecha team eats here too when they are not out, and it is the first of many meals on this programme where the people at the table are the people doing the work.',
            'It is also the last meal above the treeline. From here the road only goes down.',
          ),
          {
            tone: 'warm',
            location: 'Wayqecha Cloud-forest Lodge',
            startTime: '13:00 hs',
            media: media('single', [cs('CS-D03-04-IMG-06')]),
          },
        ),
        mv(
          'd3-down-manu-road',
          'Down the Manu Road',
          P(
            'The afternoon belongs to the Manu Road, dropping from cloud forest toward rainforest through streams, waterfalls and rapid shifts in vegetation.',
            'It is one of the most studied elevational gradients on Earth, and the reason is visible from the window: in a single afternoon the forest turns over almost completely, band by band, each one with its own set of species and almost none shared with the band above. Tree ferns give way to palms, moss gives way to lianas, and the temperature climbs by fifteen degrees.',
            'The guide stops to read the changing landscape rather than to cover distance. For volunteers who are about to spend weeks measuring one band of this gradient, seeing all of it in one afternoon is the context that makes the rest make sense.',
          ),
          { label: 'Wayqecha Cloud-forest Lodge', time: '14:00 hs' },
          { label: 'Peru Verde Conservation Area CORL', time: '16:00 hs' },
          {
            media: media('carousel', [
              cs('CS-D03-04-IMG-07'),
              csPending('CS-D03-04-IMG-07B', 'Manu Road carousel — frame 2 pending original'),
              csPending('CS-D03-04-IMG-07C', 'Manu Road carousel — frame 3 pending original'),
            ]),
          },
        ),
        st(
          'd3-cock-of-the-rock-lek',
          'The Cock-of-the-Rock Lek at Four',
          P(
            "Peru's national bird displays on the same ground year after year, and only at dawn and in the late afternoon. Four o'clock is the middle of the window, and the whole day is timed backwards from it.",
            'A lek is a stage rather than a nest. A dozen or more males gather in the same few trees and compete by bowing, snapping their bills and producing a noise somewhere between a squeal and a grunt, while the females watch from above and make the only decision that matters. The males are an improbable orange with a disc-shaped crest that covers the bill completely, and in the low light of a cloud-forest ravine they look lit from inside.',
            'It is also a first lesson in how this programme works: the hour is fixed by the animal, not by the schedule, and everything else bends around it.',
          ),
          {
            tone: 'heroic',
            location: 'Peru Verde Conservation Area CORL',
            startTime: '16:00 hs',
            duration: '1 hour',
            callout: important('Active at dawn and dusk only, and subject to weather.'),
            media: media('single', [cs('CS-D03-04-IMG-08')]),
          },
        ),
        st(
          'd3-night-cloud-forest',
          'Night in the Cloud Forest',
          P(
            'The single night between the Andes and the station, at Cock of the Rock Lodge or at Manu Bio-Lodge depending on availability. Both sit in the mid-elevation band and both are a different forest from anything above or below.',
            'This is the night the group notices the change. The cold thin air of the morning has gone, replaced by warmth, humidity and a wall of insect noise that was not there at lunchtime. Cabins with mosquito nets and hot water, generator power for part of the evening, and a first dinner where the conversation is mostly about what everybody saw on the way down.',
          ),
          {
            tone: 'warm',
            location: 'Cock of the Rock Lodge or Manu Bio-Lodge',
            checkInTime: '17:00 hs',
            checkOutTime: '10:00 hs',
            media: media('grid', [cs('CS-D03-04-IMG-09'), cs('CS-D03-04-IMG-10')]),
          },
        ),
        st(
          'd4-early-birding',
          'Day 4 · Early Morning Birding',
          '',
          {
            startTime: '05:30 hs',
            duration: '1 hour, 15 minutes',
            contentBlocks: [
              textBlock(
                'd4-early-birding',
                'An optional first session at 500 metres, and worth the alarm. This is the foothill band, where montane and lowland communities overlap — so the list from one hour here shares almost nothing with the list from yesterday morning at 3,500 metres, and that contrast is the fastest way to understand what the gradient actually means.',
                'Most people go.',
              ),
            ],
          },
        ),
        st(
          'd4-oroya-laboratory',
          'The Oroya and the Laboratory',
          '',
          {
            tone: 'heroic',
            location: 'Manu Bio-Lodge',
            startTime: '08:15 hs',
            duration: '2 hours, 45 minutes',
            contentBlocks: [
              textBlock(
                'd4-oroya-1',
                'The morning crosses the Piñi Piñi by oroya — the hand-hauled cable trolley that is the working way across, not an attraction. You sit in it and pull yourself over, with the river running underneath.',
                'On the far side, the laboratory and the regeneration plots. The lab runs entomology and herpetology work on the surrounding forest: light traps sorted and pinned, amphibian surveys along the streams, whatever came in the night before still under the scope.',
                'It is a deliberate preview. The plots ask the same question the volunteers will spend the whole placement on — what comes back on cleared ground, in what order, how fast — at a site that has been working on it for years. Seeing it the day before arriving at the station means nobody turns up at the Manu Learning Centre without knowing what the work is for.',
              ),
              mediaBlock('d4-oroya-11', 'single', [cs('CS-D03-04-IMG-11')]),
              mediaBlock('d4-oroya-12-13', 'grid', [
                cs('CS-D03-04-IMG-12'),
                cs('CS-D03-04-IMG-13'),
              ]),
            ],
          },
        ),
        mv(
          'd4-downstream-station',
          'Downstream to the Station',
          P(
            'Forty minutes of road to Atalaya, a small river port where the road network of southern Peru simply stops: a bank of mud steps, a line of wooden boats, and nothing beyond.',
            'Then thirty to forty minutes by boat down the Alto Madre de Dios to the station landing. The river here is braided rather than single, splitting around gravel bars a kilometre long, with terns and skimmers on the open stones and swallows nesting in the cut banks.',
            'From here there is no road. Everything that reaches the station for the rest of the placement — food, fuel, people, post — arrives the way the group just did.',
          ),
          { label: 'Atalaya Port', time: '12:00 hs' },
          { label: 'Manu Learning Centre, Alto Madre de Dios, Peru', time: '12:35 hs' },
          {
            // Composition 7 — three large pending
            media: media('single', [
              cs('CS-D03-04-IMG-14'),
            ]),
          },
        ),
        st(
          'd4-lunch-station',
          'Lunch at the Station',
          P(
            'Arrival in time for lunch, at the long table where every meal from here on is eaten. This is where the programme stops being travel.',
            'Over lunch comes the introduction to how the station actually lives: the rota, the kitchen, the shared spaces, water and power and what they can and cannot take, what gets washed and when, how to move around research that is in progress. The house rules of a place where people from a dozen countries share a kitchen for weeks at a time, and where everyone — volunteers, interns, researchers, staff — is on the same rota.',
            'It sounds administrative and it is not. It is the first unhurried hour of the programme, the first conversation that is not logistics, and in practice it is where the friendships of the placement start.',
          ),
          {
            tone: 'warm',
            startTime: '12:30 hs',
            media: media('single', [
              cs('CS-D03-04-IMG-15'),
            ]),
          },
        ),
        st(
          'd4-orientation-sign-on',
          'Orientation and Sign-On',
          P(
            'Buildings and services, timetables, rubber boots fitted, risk assessment, rules and code of conduct, and the final documents signed.',
            'Then the first walk into regenerating forest, up to the Mirador. At dinner the group meets the community that lives and works here, and the evening closes with the introduction to the organisation and its projects.',
          ),
          {
            media: media('single', [
              cs('CS-D03-04-IMG-16'),
            ]),
          },
        ),
        st(
          'd4-overnight-mlc',
          'Overnight at the Manu Learning Centre',
          P(
            'Comfortable, airy accommodation shared with up to three others, with a mosquito net and fresh bedding every week.',
            'The station is full of people from every background — local and international student groups, visiting researchers, interns, travellers — and community spirit here is not a slogan, it is the operating condition. Everyone is on the same kitchen rota, everyone eats at the same long table, and the person washing up next to you may have been studying this forest for a decade.',
            'Most volunteers describe the first night as the loudest sleep of their lives and the fourth night as the best.',
          ),
          {
            tone: 'warm',
            location: 'Manu Learning Centre',
            checkInTime: '12:30 hs',
            checkOutTime: '10:00 hs',
            media: media('grid', [
              cs('CS-D03-04-IMG-17'),
              cs('CS-D03-04-IMG-18'),
            ]),
          },
        ),
      ],
    },

    // ── Days 5–9 ────────────────────────────────────────────────────────────
    {
      id: 'days-5-9',
      dayStart: 5,
      dayEnd: 9,
      navLabel: 'Days 5–9',
      title: 'Training, and finding the rhythm',
      chapterTitle: 'Training, and finding the rhythm',
      intro: 'Before You Are Useful',
      heroImage: cs('CS-D05-09-PANEL'),
      activities: [
        st(
          'd5-emergency-first-response',
          'Day 5 · Emergency First Response',
          P(
            'A full day of training, and the one part of the programme nobody negotiates. Every participant is certified in first aid and emergency response specific to this site and this region, taught by qualified staff, whatever the length of their placement.',
            'The reason it takes a whole day is the geography. The station sits on the bank of the Alto Madre de Dios and the way out is by boat. The nearest hospital is hours away and the last stretch of any evacuation is not a road. What matters here is not memorising a syllabus but being the person who knows what to do in the twenty minutes before help can possibly arrive — so the day is practical, repetitive and run until the responses are automatic.',
            'Risk assessment and site-specific health and safety follow, and at some point in the placement everyone learns to handle a machete safely. Nobody joins a field team before this is done.',
          ),
        ),
        st(
          'd6-station-runs-itself',
          'Day 6 · How the Station Runs Itself',
          P(
            'A day on the running of the place: reserve and lodge maintenance, the biogardens, water and waste management, and a turn in the kitchen.',
            'A field station in the Amazon is a piece of infrastructure before it is a research programme, and the day is here because knowing how it feeds and waters itself changes how everything after it reads. It is also the first day of real physical work, which is useful information for everyone concerned.',
          ),
          {
            location: 'Manu Learning Centre',
            duration: 'Full day',
            media: media('grid', [cs('CS-D05-09-IMG-01'), cs('CS-D05-09-IMG-02')]),
          },
        ),
        st(
          'd7-first-sunday',
          'Day 7 · The First Sunday',
          P(
            'Sunday is off, every week, for everyone at the station including the permanent research team. Nothing is scheduled and nothing is expected, and the first one lands here.',
            'What people actually do with it: sort out their kit and their washing, catch up on sleep, read, walk the trails without a protocol to follow, swim, run or stretch, write home when the connection allows, or go down to Salvación. Some volunteers use it to go over their notes from the week while the week is still fresh.',
            'A placement of fieldwork in this humidity is more tiring than it sounds. The rest day is not a courtesy, it is what makes the sixth week possible.',
          ),
          { tone: 'warm' },
        ),
        st(
          'd8-learning-the-method',
          'Day 8 · Learning the Method',
          P(
            'The morning goes into the forest with the field staff: tropical ecology, how the trail system is laid out and numbered, how a sighting becomes a record that survives review, and why the protocol is written the way it is.',
            'The afternoon and the night cover the specific projects running that month, because the training is never generic — a volunteer arriving in a month heavy on herpetology learns different things from one arriving in a month heavy on transects. The night session exists because half the protocols only run after dark.',
            'Every volunteer also has a thirty to forty minute session with a member of staff on expectations, both sides saying what they expect out loud. It is the most useful half hour of the first week and the reason very few placements go wrong later.',
          ),
          {
            location: 'Manu Learning Centre',
            duration: 'Full day and evening',
            media: media('carousel', [
              cs('CS-D05-09-IMG-03'),
              cs('CS-D05-09-IMG-04'),
              cs('CS-D05-09-IMG-05'),
            ]),
          },
        ),
        st(
          'd9-community-and-projects',
          'Day 9 · The Community Side, and Choosing Your Projects',
          '',
          {
            tone: 'heroic',
            location: 'Salvación Town',
            duration: 'Full day',
            contentBlocks: [
              textBlock(
                'd9-1',
                'An early start to Salvación, stopping on the way at Machuwasi — an oxbow lake run as a community tourism project and the best birdwatching in the valley.',
                'Then the local project team: how the organisation works with the community, what the families here actually face, and which solutions are being built — the biogardens, the agroforestry plots, the schools programme. Seeing it on the ground is different from reading about it, and it is the day most volunteers point to when they say the conservation argument finally made sense.',
                'Back at the station, each volunteer sits down with a supervisor and the placement gets decided: interests and background against what the programme needs this month. The evening is the official welcome.',
              ),
              mediaBlock('d9-img-06', 'single', [cs('CS-D05-09-IMG-06')]),
              calloutBlock(
                'd9-community-impact',
                tip(
                  "Local people are employed for the community projects rather than replaced by volunteers. That is why community work is a smaller share of a volunteer's time than the research is — and it is deliberate.",
                ),
              ),
            ],
          },
        ),
      ],
    },

    // ── Days 10–31 ──────────────────────────────────────────────────────────
    {
      id: 'days-10-31',
      dayStart: 10,
      dayEnd: 31,
      navLabel: 'Days 10–31',
      title: 'Active project involvement',
      chapterTitle: 'Active project involvement',
      intro: 'The Work Itself',
      heroImage: cs('CS-D10-31-PANEL'),
      activities: [
        st(
          'd10-how-the-weeks-run',
          'How the Weeks Run',
          P(
            'Monday to Saturday on conservation research or community projects; Sunday off, for everyone including the permanent team. The projects themselves are described in full earlier in this itinerary; allocation follows the plan agreed on Day 9 and rotates, so most volunteers work across several rather than one.',
            'A day has a shape rather than a schedule. Out before or at first light, because that is when the forest is working and when most of the protocols require the data. Back for lunch and through the heat. A second session in the afternoon, a third after dark when the herpetology or the clay-lick work calls for it, and the evening on data entry — which is a larger share of the placement than most people expect, and where the method actually gets learned.',
            'Talks, presentations, debates and workshops run every week, and there is always something to join.',
          ),
        ),
        st(
          'd10-machuwasi',
          'Machuwasi',
          P(
            'Every placement visits the Machuwasi oxbow at least once, and the longer ones usually several times.',
            'It is an old arm of the river, cut off and gone still, worked from a raft that is poled rather than motored. Still water in the Amazon behaves nothing like moving water: hoatzin clatter in the bank vegetation, anhinga dry their wings on dead branches, sungrebe work the margins, and the bird list for the site is the richest in the valley.',
            'It is also the clearest example on the programme of conservation that pays a village rather than costing it. Machuwasi is community-run. The fee goes to the community that protects it, the guides are from there, and the wetland is standing because that arrangement is worth more intact than drained. Volunteers see the ecological argument and the economic one in the same afternoon.',
          ),
          {
            tone: 'heroic',
            location: 'Machuwasi Wetland, Salvacion',
            media: media('grid', [cs('CS-D10-31-IMG-01'), cs('CS-D10-31-IMG-02')]),
          },
        ),
        st(
          'd10-what-weeks-build-on',
          'What the Weeks Build On',
          P(
            'Nothing in this part of the programme is new information. It is the first week applied, over and over, until it stops being instructions.',
            'The first aid from Day 5 is why a volunteer can be sent out on a trail. The method from Day 8 is why the data they bring back is usable. The conversation with a supervisor on Day 9 is why they are on this project and not another one. And the house rules from the first lunch are why thirty people sharing one kitchen for weeks works at all.',
            'By the second or third week the volunteer knows the trail numbers, knows which camera has a battery problem, takes their turn in the kitchen without being asked and runs a survey on their own. That shift is the real deliverable of the placement.',
          ),
          {
            media: media('single', [
              { ...cs('CS-D10-31-IMG-03'), objectPosition: 'center 78%' },
            ]),
          },
        ),
        st(
          'd10-it-repeats',
          'It Repeats, and That Is the Point',
          '',
          {
            contentBlocks: [
              textBlock(
                'd10-repeats-1',
                'By the second week the method stops being instructions and becomes habit, which is when the data starts being usable and when volunteers notice what the protocol does not ask about.',
              ),
              textBlockStrong(
                'd10-repeats-2',
                'The work is repetitive. The same transects, the same traps, the same forms. A transect is only worth walking because it has been walked the same way for years. Anyone who needs a new activity every day will struggle; anyone who wants to understand how ecological knowledge is produced will find this is where it starts to make sense.',
                ['The work is repetitive.'],
              ),
            ],
          },
        ),
        st(
          'd10-overnight-mlc',
          'Overnight at Manu Learning Centre',
          P(
            '28 nights at the station in total — long enough that it stops being accommodation and becomes where you live.',
            'The rhythm settles within the first week: early starts on survey days, the long table three times a day, the kitchen rota, laundry on the line, and evenings in the one room with light in it. People read, play cards, enter data, argue about identifications and go to bed early because the forest starts at five.',
          ),
          {
            tone: 'warm',
            location: 'Manu Learning Centre',
            checkOutTime: '10:00 hs',
          },
        ),
      ],
    },

    // ── Special · Shintuya ──────────────────────────────────────────────────
    {
      id: 'special-shintuya',
      eyebrow: 'Special · Shintuya',
      navLabel: 'Special · Shintuya',
      title: 'Hot Springs, a Waterfall and a Community',
      chapterTitle: 'Hot Springs, a Waterfall and a Community',
      intro: 'A day downstream, scheduled during the placement',
      // Prefer top of frame so the upper jumper stays fully visible in the sticky panel.
      heroImage: { ...cs('CS-SP-PANEL'), objectPosition: 'center top' },
      activities: [
        st(
          'special-shintuya-hot-springs',
          'Shintuya Hot Springs and Waterfall',
          '',
          {
            tone: 'heroic',
            location: 'Shintuya Community',
            duration: 'Full day',
            contentBlocks: [
              {
                _type: 'text',
                _key: 'shintuya-1-text',
                body: [
                  {
                    _type: 'block',
                    _key: 'shintuya-1-p0',
                    style: 'normal',
                    markDefs: [],
                    children: [
                      {
                        _type: 'span',
                        marks: [],
                        text: 'A full day downstream to the community of Shintuya, its thermal springs and its waterfall. Thermal water runs out of the rock a few metres from the river, and the waterfall is reached on foot through forest from the village.',
                      },
                    ],
                  },
                  {
                    _type: 'block',
                    _key: 'shintuya-1-p1',
                    style: 'normal',
                    markDefs: [],
                    children: [
                      {
                        _type: 'span',
                        marks: [],
                        text: 'It is the one day of the placement with no protocol attached, and it is also more of Manu than most volunteers would otherwise see — a different stretch of river, a different community, and a reminder that the reserve sits inside a landscape that people live in.',
                      },
                    ],
                  },
                  {
                    _type: 'block',
                    _key: 'shintuya-1-p2',
                    style: 'normal',
                    markDefs: [],
                    children: [
                      {
                        _type: 'span',
                        marks: ['strong'],
                        text: 'This day is not fixed to a date.',
                      },
                      {
                        _type: 'span',
                        marks: [],
                        text: ' It is scheduled during the placement according to river conditions, the project calendar and the size of the group, and the team confirms it on site. Included in the four and six-week programmes.',
                      },
                    ],
                  },
                ],
              },
              mediaBlock('shintuya-img', 'single', [cs('CS-SP-IMG-01')]),
              calloutBlock(
                'shintuya-alt',
                important(
                  'Volunteers who would rather stay at the station that day join reserve maintenance, the sustainable initiatives or the kitchen. Neither option is a rest day.',
                ),
              ),
              calloutBlock('shintuya-included', {
                variant: 'included',
                title: 'Included special',
                body: 'Included in the four-week Conservation Season programme, subject to river conditions, the project calendar and group size. Confirmed on site.',
              }),
            ],
          },
        ),
      ],
    },

    // ── Add-on · Romero ─────────────────────────────────────────────────────
    {
      id: 'addon-romero',
      eyebrow: 'Add-on · Romero',
      navLabel: 'ADD-ON · Romero',
      title: 'Three Nights in Forest That Was Never Cut',
      chapterTitle: 'Three Nights in Forest That Was Never Cut',
      intro: 'An optional extension into the Core, arranged on request',
      heroImage: cs('CS-ADD-PANEL'),
      activities: [
        st(
          'romero-why-the-core',
          'Why the Core Is Worth the Add-On',
          P(
            'The whole placement is spent measuring forest that is coming back. Refugio Romero is the forest it is coming back towards.',
            'Romero sits inside Manu National Park, up the Manu river beyond the Limonal control post, where entry is permit-controlled and visitor numbers are capped. Nothing there has been logged, cleared or burned. For a volunteer who has spent weeks walking transects through three regeneration stages, three nights in the undisturbed reference condition is the most useful comparison available anywhere in this landscape — and it is the one the station\'s own figures are measured against.',
            'The 80% figure quoted for the Manu Learning Centre is 80% of this. Most volunteers who take the extension say the dataset stopped being abstract the moment they walked the thing it is compared to.',
          ),
          {
            media: media('single', [cs('CS-ADD-IMG-01')]),
          },
        ),
        st(
          'romero-up-the-manu',
          'Up the Manu, Past Limonal',
          '',
          {
            contentBlocks: [
              textBlock(
                'romero-up-1',
                'Downstream from the station on the Alto Madre de Dios, then a turn north at the junction and up the Manu itself. The clear water of the Manu runs beside the silt of the main river for several hundred metres without mixing, a visible line down the middle of the channel.',
                'Limonal is the SERNANP control post at the mouth, and everything stops there: names, numbers, permits, destination, hour of passing in both directions. It takes a few minutes and it is worth paying attention to. After weeks of hearing about protection as a concept, this is protection as two rangers and a register, at the only point where the river can be counted.',
                'Beyond the post the forest on both banks has never been touched.',
              ),
              mediaBlock('romero-up-02', 'single', [cs('CS-ADD-IMG-02')]),
              mediaBlock('romero-up-03', 'single', [cs('CS-ADD-IMG-03')]),
            ],
          },
        ),
        st(
          'romero-cocha-salvador',
          'Cocha Salvador and the Giant Otters',
          '',
          {
            tone: 'heroic',
            location: 'Cocha Salvador, Manu National Park',
            duration: 'Full day',
            contentBlocks: [
              textBlock(
                'romero-cocha-1',
                'Cocha Salvador is the largest oxbow lake in the Core and it is worked from a catamaran platform, without an engine, because that is the only way to get close.',
                'It holds a resident family of giant river otters — endangered, territorial, loud, and entirely unbothered by a silent platform at thirty metres. Alongside them: hoatzin in the bank vegetation, agami and rufescent tiger-herons in the shallows, anhinga, sungrebe along the margins, and black caiman that are genuinely large.',
                'The river morning before it is the other half of the day. The Manu at dawn is where the large fauna of this park is actually seen: horned screamer and jabiru on the beaches, razor-billed curassow at the forest edge, capybara, and fresh tapir tracks in the mud most mornings. Jaguar on a beach is realistic here and nowhere else on the programme.',
              ),
              mediaBlock('romero-cocha-04', 'single', [cs('CS-ADD-IMG-04')]),
              mediaBlock('romero-cocha-05-06', 'grid', [
                cs('CS-ADD-IMG-05'),
                cs('CS-ADD-IMG-06'),
              ]),
            ],
          },
        ),
        st(
          'romero-trails-beaches',
          'Trails, Beaches and the Quietest Nights',
          P(
            'The lodge trails run through terra firme forest at 200 metres — the densest, tallest and hardest-to-photograph habitat on the whole route, where everything happens in the canopy, fast, and then stops. Mixed flocks move through at first light: twenty or thirty unrelated species travelling as one unit, nothing for twenty minutes and then everything at once.',
            'At night the difference from the station is in the volume and in the size of what is calling. Potoos, owls, tree frogs in layers, and the occasional crash somewhere off the trail that nobody identifies. Volunteers who have been at the Manu Learning Centre for weeks notice immediately that this forest sounds fuller, and that observation is itself a kind of data.',
          ),
          {
            location: 'Refugio Romero, Manu National Park',
            duration: 'Mornings and evenings',
            media: media('single', [cs('CS-ADD-IMG-07')]),
          },
        ),
        st(
          'romero-three-nights',
          'Three Nights at Refugio Romero',
          '',
          {
            tone: 'warm',
            location: 'Refugio Romero, Manu National Park, Peru',
            contentBlocks: [
              textBlock(
                'romero-nights-1',
                'Cabins with mosquito nets, shared facilities and generator power for a few hours in the evening. No neighbours, no road and no signal — simpler than the station, and the quietest place most volunteers will ever sleep.',
                'Staying inside the park rather than at its edge is not something that can be arranged casually. The permits, the registration and the capped numbers are the reason the forest outside the cabin is in the condition it is in.',
              ),
              mediaBlock('romero-nights-08', 'single', [cs('CS-ADD-IMG-08')]),
              mediaBlock('romero-nights-09-10', 'grid', [
                cs('CS-ADD-IMG-09'),
                cs('CS-ADD-IMG-10'),
              ]),
            ],
          },
        ),
        st(
          'romero-how-extension-works',
          'How the Extension Works',
          '',
          {
            contentBlocks: [
              textBlock(
                'romero-how-1',
                'Two or three nights, scheduled inside the placement according to the project calendar, river conditions and how many people want to go. The team confirms the dates on site.',
                'It runs on a minimum group size, so it is worth raising early with the other volunteers in the cohort rather than in the last week. Volunteers who stay at the station during those days continue on their allocated projects as normal.',
              ),
              calloutBlock(
                'romero-how-fee',
                importantWithStrongLead(
                  'Not included in the programme fee.',
                  'The extension is quoted separately and paid directly, and it covers river transport, park permits, accommodation, meals and guiding at Refugio Romero. Ask the team at any point during the placement.',
                ),
              ),
            ],
          },
        ),
      ],
    },

    // ── Day 32 ──────────────────────────────────────────────────────────────
    {
      id: 'day-32',
      dayNumber: 32,
      navLabel: 'Day 32',
      title: 'Return to Cusco',
      chapterTitle: 'Return to Cusco',
      intro: 'The Gradient in Reverse',
      heroImage: cs('CS-D32-PANEL'),
      activities: [
        mv(
          'd32-last-journey',
          'One Last Journey Through Manu',
          P(
            'River to Atalaya, then the Manu Road back up: lowland forest, cloud forest, the pass at Acjanaco, and the Andean valleys into Cusco. Lunch at Wayqecha on the way.',
            'A full day, and the same landscape read by somebody who has now spent a placement inside it. On the way down it was scenery. On the way up it is a gradient with bands in it, and most volunteers find they are naming things from the window that they could not have seen a month earlier. That change is the clearest measure of what the placement did.',
            'The last stretch over the pass is usually quiet in the vehicle.',
          ),
          { label: 'Manu Learning Centre', time: '06:30 hs' },
          { label: 'Cusco, Peru', time: '18:00 hs' },
          {
            media: media('single', [cs('CS-D32-IMG-01')]),
          },
        ),
        st(
          'd32-hostel-cusco',
          'Hostel in Cusco',
          P(
            'Last included night, back in the city — hot showers, wifi, and the strange disorientation of traffic noise after weeks of forest.',
            'Most cohorts go out for dinner together. It is nobody\'s responsibility to organise it and it happens every time.',
          ),
          { tone: 'warm', location: 'Cusco, Peru' },
        ),
      ],
    },

    // ── Day 33 ──────────────────────────────────────────────────────────────
    {
      id: 'day-33',
      dayNumber: 33,
      navLabel: 'Day 33',
      title: 'Programme sign out',
      chapterTitle: 'Programme sign out',
      intro: 'Taking It With You',
      heroImage: cs('CS-D33-PANEL', 'Cusco — programme sign-out with the cohort'),
      activities: [
        st(
          'd33-sign-out',
          'Sign Out',
          P(
            'Sign-out at the office, and the summary of what the cohort actually produced: survey effort by project, records logged, species added to the reserve list, and where the data went.',
            'It is a short session and it is the point of the whole thing. Volunteers leave knowing the number of transects they walked and the number of records that now sit in a twenty-year dataset with their cohort\'s name on them — not an estimate of impact, but a count.',
            'An airport drop-off is available on request. The programme officially ends at midday.',
          ),
          { location: 'Cusco, Peru', startTime: '09:00 hs', duration: '2 hours' },
        ),
        st(
          'd33-what-you-leave-with',
          'What You Leave With',
          P(
            'A placement of field experience that is citable, a reference from the station on request, and training in methods — transect survey, camera-trap deployment, specimen handling, species identification, data entry to protocol — that transfers to any field programme anywhere.',
            'And a clear picture of how conservation science is really done: slowly, repetitively, in bad weather, by people who keep turning up. Most volunteers say that was the part they did not expect and the part they still think about.',
          ),
          {
            callout: tip(
              'Volunteer fees fund the monitoring, the restoration work and the community projects described in this itinerary.',
            ),
          },
        ),
      ],
    },

    // ── Where you'll stay (after Day 33, before What's included) ────────────
    {
      id: 'where-youll-stay',
      navLabel: 'Stay',
      title: "Where you'll stay",
      activities: [],
      accommodation: {
        title: "Where you'll stay",
        lead:
          '28 nights at the Manu Learning Centre, one night in the cloud forest and three nights in Cusco.',
        totalNightsLabel: '32 nights in total',
        stays: [
          {
            id: 'stay-mlc',
            prominence: 'primary',
            nightCount: 28,
            nightLabel: '28 nights',
            options: [
              {
                id: 'opt-mlc',
                name: 'Manu Learning Centre',
                nightBadge: '28 nights',
                pillText: 'Primary base',
                meta: 'Research and education eco lodge in the buffer zone of the Manu Biosphere Reserve.',
                chips: ['Shared rooms', 'Research station living', 'Field base'],
                conditions:
                  'Rooms shared with up to three others, with a mosquito net and fresh bedding every week.',
                image: cs('CS-STAY-MLC', 'Manu Learning Centre accommodation'),
                ctaHref: '/lodges/manu-learning-centre',
                ctaLabel: 'View full lodge page',
              },
            ],
          },
          {
            id: 'stay-cloud-forest',
            prominence: 'standard',
            nightCount: 1,
            nightLabel: '1 night total',
            title: 'Cloud forest accommodation',
            availabilityNote:
              'One night at either lodge below, subject to availability — not both.',
            options: [
              {
                id: 'opt-cock-of-the-rock',
                name: 'Cock of the Rock Lodge',
                pillText: 'Cloud forest',
                meta: 'Mid-elevation lodge on the Manu Road corridor.',
                chips: ['Subject to availability'],
                image: cs('CS-STAY-COTR', 'Cock of the Rock Lodge accommodation'),
              },
              {
                id: 'opt-manu-bio-lodge',
                name: 'Manu Bio-Lodge',
                pillText: 'Cloud forest',
                meta: 'Manu Road rainforest lodge on the cloud-forest corridor.',
                chips: ['Subject to availability'],
                image: cs('CS-STAY-MBL', 'Manu Bio-Lodge accommodation'),
                ctaHref: '/lodges/manu-bio-lodge',
                ctaLabel: 'View full lodge page',
              },
            ],
          },
          {
            id: 'stay-cusco',
            prominence: 'standard',
            nightCount: 3,
            nightLabel: '3 nights',
            title: 'Cusco accommodation',
            options: [
              {
                id: 'opt-cusco-hostel',
                name: 'Shared hostel in Cusco',
                nightBadge: '3 nights',
                pillText: 'Cusco',
                meta: 'Shared hostel rooms for programme arrival, orientation and the return night before departure.',
                chips: ['Shared rooms', 'Days 1, 2 and 32'],
                conditions:
                  'Provider details are confirmed with accepted volunteers.',
                image: cs('CS-STAY-CUSCO', 'Shared hostel accommodation in Cusco'),
              },
            ],
          },
        ],
      },
    },

    // ── What's Included ─────────────────────────────────────────────────────
    {
      id: 'whats-included',
      navLabel: "What's Included",
      title: "What's included",
      // heroImage kept for type compatibility; inclusions sections render full-width (no sticky panel).
      // Reserved CS-INC-PANEL is intentionally not implemented on this section.
      heroImage: slot(
        "WHAT'S INCLUDED — Day panel",
        'Shared station table at the Manu Learning Centre — meals, boats and field kit',
      ),
      activities: [],
      inclusions: {
        title: "What's included",
        lead: '33 days, fully supported',
        includedTitle: 'Included',
        excludedTitle: 'Not included',
        included: [
          {
            id: 'inc-airport',
            title: 'Airport transfers in Cusco',
            description:
              'Collection on arrival at any hour and drop-off on departure, on request.',
          },
          {
            id: 'inc-accommodation',
            title: 'Accommodation, 32 nights',
            description:
              'Three nights in a shared hostel in Cusco (Days 1, 2 and 32), one night in the cloud forest at Cock of the Rock Lodge or Manu Bio-Lodge depending on availability, and 28 nights at the Manu Learning Centre in a room shared with up to three others, with a mosquito net and fresh bedding every week.',
          },
          {
            id: 'inc-meals',
            title: 'All meals from Day 2 to the final day',
            description:
              'Three meals a day plus packed lunches, typical local fare: rice with a sauce, beans, vegetables, soups and occasional meat. Dietary restrictions catered for when stated clearly on the application form.',
          },
          {
            id: 'inc-transport',
            title: 'All transport',
            description:
              'Cusco to the station and back, including the Manu Road and the Alto Madre de Dios navigation with boat, motorist, crew, life jackets and safety equipment.',
          },
          {
            id: 'inc-efr',
            title: 'Emergency First Response training',
            description:
              'Field first aid and emergency response, taught by qualified staff. Included in every programme length.',
          },
          {
            id: 'inc-risk',
            title: 'Risk assessment and safety training',
            description: 'Site-specific health and safety, including safe machete use.',
          },
          {
            id: 'inc-training',
            title: 'Full research training',
            description:
              'Tropical ecology, the trail system, sighting records and the protocol for the projects running that month, plus a one-to-one expectations session.',
          },
          {
            id: 'inc-supervised',
            title: 'Supervised project involvement',
            description:
              'Allocation across the live research and community projects, agreed with a supervisor on Day 9 and rotating through the placement.',
          },
          {
            id: 'inc-talks',
            title: 'Weekly talks, debates and workshops',
            description: 'Run every week at the station.',
          },
          {
            id: 'inc-boots',
            title: 'Rubber boots',
            description: 'Provided at the station for the duration of the placement.',
          },
          {
            id: 'inc-water',
            title: 'Drinking water, tea and coffee',
            description: 'Available at the station at all times.',
          },
          {
            id: 'inc-machuwasi',
            title: 'Machuwasi wetland',
            description:
              "At least one visit to the Machuwasi oxbow lake, a community-run site and the best birdwatching in the valley. Additional visits depending on the month's programme.",
          },
          {
            id: 'inc-shintuya',
            title: 'Shintuya hot springs and waterfall',
            description:
              'A day trip downstream to the Shintuya community, included in the four and six-week programmes.',
          },
        ],
        excluded: [
          {
            id: 'exc-flights',
            title: 'Flights',
            description: 'International and domestic flights are not included.',
          },
          {
            id: 'exc-insurance',
            title: 'Travel insurance',
            description:
              'Mandatory for this programme and must cover remote fieldwork. Proof is requested before departure.',
          },
          {
            id: 'exc-vaccinations',
            title: 'Vaccinations and personal medication',
            description: 'Not included. Yellow fever vaccination is recommended.',
          },
          {
            id: 'exc-equipment',
            title: 'Personal equipment',
            description:
              'Binoculars, head torch, field clothing, waterproofs and daypack are not included.',
          },
          {
            id: 'exc-internet',
            title: 'Internet access',
            description:
              'Sporadic and unreliable at this location, and best treated as a luxury rather than a service. At the Manu Learning Centre it is chargeable.',
          },
          {
            id: 'exc-accommodation-outside',
            title: 'Accommodation outside the programme dates',
            description:
              'Nights in Cusco before Day 1 or after Day 33 are not included. The programme ends at midday on the final day.',
          },
          {
            id: 'exc-romero',
            title: 'Optional extension to Refugio Romero',
            description:
              'A two or three-night trip into Manu National Park can be arranged as a paid add-on, subject to group size and availability.',
          },
          {
            id: 'exc-alcohol',
            title: 'Alcoholic drinks and personal expenses',
            description: 'Not included.',
          },
          {
            id: 'exc-gratuities',
            title: 'Gratuities',
            description: 'Tips for guides, drivers and station staff are not included.',
          },
          {
            id: 'exc-delays',
            title: 'Costs caused by delays beyond our control',
            description:
              'Additional expenses due to weather, road or river conditions are not included.',
          },
        ],
      },
    },

    // ── Before you apply (practical info — #good-to-know preserved) ─────────
    {
      id: 'good-to-know',
      navLabel: 'Before you apply',
      title: 'Before you apply',
      activities: [],
      practicalInfo: {
        title: 'Before you apply',
        lead: 'Operational conditions for the Conservation Season placement.',
        groups: [
          {
            id: 'gtk-who',
            title: 'Who this is for',
            body: P(
              'Biology, ecology, environmental science and veterinary students; career changers; and anyone who wants field experience that stands up on a CV rather than on a photo album.',
              'No previous field experience is required — the training in the first week exists precisely for that, and people arrive every cohort having never held a quadrat. What the programme asks for is the willingness to do the same transect again next week, because that is what a time series is made of.',
              'It works best for people who want to be useful rather than entertained, and who are interested in the answer to a question that takes twenty years to ask properly.',
            ),
          },
          {
            id: 'gtk-conditions',
            title: 'Life at the station',
            body: P(
              'Comfortable shared rooms with mosquito nets and fresh bedding weekly, shared bathrooms with showers, and generator power on a set schedule — enough to charge what matters, around meals and in the evening.',
              'Meals are communal, cooked at the station, and genuinely good: produce from the biogardens, fish from the river, and a kitchen that feeds thirty people three times a day without repeating itself too often. The rota is shared by everyone, volunteers and researchers alike.',
              'It is warm and humid, and the forest is loud at night. Most volunteers stop noticing inside a week and a good number say afterwards that it was the best sleep they have had.',
            ),
          },
          {
            id: 'gtk-bring',
            title: 'What to bring',
            body: P(
              'Light long-sleeved field clothing, full waterproofs, a head torch with spare batteries, a power bank, insect repellent, a refillable bottle and a notebook that survives rain. Warm layers for the cloud forest night and the pass on Day 3.',
              'Rubber boots are provided in your size. Bring your own binoculars — they are the one piece of kit that makes a daily difference on survey work, and a borrowed pair is never there when it matters.',
              'Soft luggage only, under 15 kg, plus a daypack. River transport and the station landing make rigid suitcases impractical. Anything forgotten can be bought in Cusco on Day 2.',
            ),
          },
          {
            id: 'gtk-health',
            title: 'Health & preparedness',
            body: P(
              'The programme starts in Cusco at 3,400 metres and crosses a pass at 3,500 on Day 3, then descends to 400. Two nights in Cusco are built in for that reason, and arriving a day earlier is better still.',
              'Thirteen fixed starts a year, always on a Monday. Day 3 and Day 32 are long travel days in both directions — do not book a flight out of Cusco on the evening of Day 32.',
            ),
            callouts: [
              important(
                'Minimum age 18. The July anniversary week means slightly less time on regular project activities and rather more on the celebration.',
              ),
              important(
                'Places are confirmed in order of application. Contact us for current availability on any start date.',
              ),
            ],
          },
        ],
      },
    },

    // ── Dates & pricing (combined; #departures-2027 and #rates preserved) ───
    {
      id: 'dates-pricing',
      navLabel: 'Dates & pricing',
      title: 'Dates & pricing',
      activities: [],
      datesPricing: {
        title: 'Dates & pricing',
        programmeLabel: '4-week conservation programme',
        price: 'US$2,600',
        priceMode: 'fixed',
        priceSubLabel: 'Total price per participant',
        duration: '33 days / 32 nights',
        depositLabel: 'Reserve with an initial deposit',
        deposit: 'US$520',
        depositNote: 'Just 20% of the programme fee to reserve your place.',
        bookingProviderNote: 'Booking and payment through WeTravel.',
        scheduleNote: 'Scheduled dates are subject to availability.',
        addOns: [
          {
            id: 'addon-forest-promise',
            title: 'Forest Promise — Biodiversity Credit',
            price: 'US$120',
            description:
              'Make your visit to Manu part of something that lasts. Your Forest Promise includes one verified biodiversity credit linked to 100 m² of monitored forest at the Manu Learning Centre, issued and recorded in your name.',
          },
          {
            id: 'addon-refugio-romero',
            title: 'Refugio Romero',
            price: 'Quoted separately',
            description:
              'Optional extension. Not included in the programme fee. Quoted separately and paid directly; covers river transport, park permits, accommodation, meals and guiding at Refugio Romero.',
          },
        ],
        departuresHeading: '2027 departures',
        departuresIntro: 'New cohorts every four weeks, starting on a Monday.',
        arrivalColumnLabel: 'Arrival',
        endColumnLabel: 'End of programme',
        departures: DEPARTURES_2027.map((dep, i) => ({
          id: `dep-2027-${i + 1}`,
          arrival: dep.arrival,
          end: dep.end,
        })),
        bookingHref: BOOKING_URL,
        bookingLabel: 'See Availability',
        legacyAnchors: ['departures-2027', 'rates'],
      },
    },

    // ── Terms ───────────────────────────────────────────────────────────────
    {
      id: 'terms',
      navLabel: 'Terms',
      title: 'Terms & conditions',
      activities: [],
      terms: {
        title: 'Terms & conditions',
        lead: 'Booking, eligibility and field conditions',
        accordionAriaLabel: 'Terms and conditions',
        items: [
          {
            id: 'terms-booking-payment',
            title: 'Booking and payment',
            body: 'A place is confirmed once the required deposit has been received. The remaining balance is due according to the schedule agreed at confirmation.',
          },
          {
            id: 'terms-eligibility',
            title: 'Eligibility and screening',
            body: 'Volunteers must be 18 or over. Placements are subject to a short application and, where the project involves community work, to the safeguarding checks the programme requires.',
          },
          {
            id: 'terms-in-nature',
            title: 'In nature',
            body: 'Activities and logistics operate in remote environments and may change due to weather, river and road access, safety conditions and local regulations. Project allocation depends on what is running during the placement month. Ecotone and its partners reserve the right to modify the programme for safety or operational reasons while maintaining its overall quality.',
          },
          {
            id: 'terms-wildlife',
            title: 'Wildlife',
            body: 'Wildlife activity is entirely natural and sightings can never be guaranteed. The programme is built around survey method rather than around encounters.',
          },
          {
            id: 'terms-health',
            title: 'Health and preparedness',
            body: 'The placement includes early starts, humidity and heat, uneven and often muddy terrain, long days on foot, altitude on the travel days and limited connectivity throughout. Volunteers must be fit for fieldwork and must declare medical conditions, allergies and dietary requirements in advance. Comprehensive travel and medical insurance is mandatory.',
          },
          {
            id: 'terms-luggage',
            title: 'Luggage',
            body: 'Soft luggage only, ideally under 15 kg per person, plus a daypack. River transport and station access make rigid suitcases impractical.',
          },
          {
            id: 'terms-force-majeure',
            title: 'Force majeure',
            body: 'In the event of circumstances beyond operational control, Ecotone will prioritise safety and deliver the best feasible alternative in the field.',
          },
        ],
      },
    },
  ],
}
