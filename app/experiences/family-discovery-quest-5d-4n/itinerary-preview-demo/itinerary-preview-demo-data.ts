import type { SoqtapataItineraryDay } from '@/data/soqtapataExperienceLocal'

import type { ExperienceItineraryPreviewData } from '@/components/experience-itinerary-preview/types'

const img = (id: string) =>
  `https://cdn.sanity.io/images/xri8lfrx/production/${id}-1200x800.png?w=900&q=85&fit=max&auto=format`

/**
 * Local prototype data: Family Discovery Quest day summary
 * (titles, routes, timeline, images from existing experience content).
 * Lodge badges follow overnight destinations in the day copy — demo only.
 */
const DAYS: SoqtapataItineraryDay[] = [
  {
    id: 'day1',
    dayNum: '1',
    title: 'Into the Cloud',
    subtitle: 'Cusco → Andes Crossing → Wayqecha',
    photoSrc: img('4160d4de140c1e425b0ecea9929dea249c7201ac'),
    photoAlt: 'Day 1 — Into the Cloud',
    caption: 'EcoDrone View',
    timeline: [
      {
        time: 'Early morning',
        title: 'Departure from Cusco',
        desc: 'Private pick-up from Cusco, starting the scenic journey and crossing the majestic Andes.',
      },
      {
        time: 'Morning',
        title: 'Conservation Focus',
        desc: 'Visit the Andean Bear Interpretation Centre and introduce EcoDroneView® for landscape-scale understanding.',
      },
      {
        time: 'Midday',
        title: 'The Canopy',
        desc: 'Experience the high canopy walkway and engage the family in the hands-on Cloud Catcher Experiment.',
      },
      {
        time: 'Afternoon',
        title: 'Arrival',
        desc: 'Check-in and a fresh lunch at Wayqecha Cloud Forest Lodge, followed by time to settle into the misty ecosystem.',
      },
      {
        time: 'Evening',
        title: 'Science Talk',
        desc: "A quiet evening reflection and research conversation to frame the expedition's storytelling mission.",
      },
      {
        time: 'Night',
        title: 'Rest',
        desc: 'Dinner and rest at Wayqecha Lodge.',
      },
    ],
    lodgeBadge: {
      name: 'Wayqecha Lodge',
      sub: '2,900 m.a.s.l.',
    },
  },
  {
    id: 'day2',
    dayNum: '2',
    title: 'Deep in the Reserve',
    subtitle: 'Wayqecha → Manu Bio Station',
    photoSrc: img('e16266cf068b9a8f9a8f891ee1acb638ce2d239f'),
    photoAlt: 'Day 2 — Deep in the Reserve',
    caption: 'Exploring',
    timeline: [
      {
        time: 'Early morning',
        title: 'Field Journaling',
        desc: "Early morning birding session focusing on soundscapes and logging first entries in the kids' journals.",
      },
      {
        time: 'Morning',
        title: 'Downhill Journey',
        desc: 'Travel along the famous Manu Road, watching the dramatic ecological transition unfold.',
      },
      {
        time: 'Midday',
        title: 'Lowland Arrival',
        desc: 'Check-in and lunch at Manu Bio Station, stepping into the warmth of the deep Amazon.',
      },
      {
        time: 'Afternoon',
        title: 'Exploration',
        desc: 'Guided trail walks and a thrilling cable-car river crossing to experience the forest from a new perspective.',
      },
      {
        time: 'Evening',
        title: 'Interactive Food',
        desc: 'A fun hands-on visit to the organic garden followed by a family pizza-making session.',
      },
      {
        time: 'Night',
        title: 'Night Walk',
        desc: 'Discover nocturnal wildlife using ForestWhisper® technology for soundscape awareness.',
      },
    ],
    lodgeBadge: {
      name: 'Manu Bio Station',
      sub: 'Overnight · full board',
    },
  },
  {
    id: 'day3',
    dayNum: '3',
    title: 'Wetlands and Wildlife Research',
    subtitle: 'Manu Bio Station → Machuwasi Wetland',
    photoSrc: img('8394cbbcd18339eecea1b5735c31782cc58de232'),
    photoAlt: 'Day 3 — Wetlands and Wildlife Research',
    caption: 'Wetlands',
    timeline: [
      {
        time: 'Early morning',
        title: 'Wetland Departure',
        desc: 'Early breakfast before heading out to explore the vibrant Machuwasi Wetland ecosystem.',
      },
      {
        time: 'Morning',
        title: 'Young Researchers',
        desc: 'Balsa raft navigation across the wetland; children use EcoDroneView® for a panoramic conservation perspective.',
      },
      {
        time: 'Midday',
        title: 'Recharge',
        desc: 'Return to Manu Bio Station for a fresh lunch and a midday rest.',
      },
      {
        time: 'Afternoon',
        title: 'Active Exploration',
        desc: 'Guided trail walks combined with a fun stand-up paddle session on the calm water, followed by a visit to the Paco Breeding Project.',
      },
      {
        time: 'Evening',
        title: 'Meet the Scientists',
        desc: 'Visit the biological laboratory for hands-on interviews with active rainforest researchers.',
      },
      {
        time: 'Night',
        title: 'Rest',
        desc: 'Dinner and a short nocturnal walk to track local amphibian activity.',
      },
    ],
    lodgeBadge: {
      name: 'Manu Bio Station',
      sub: 'Overnight · full board',
    },
  },
  {
    id: 'day4',
    dayNum: '4',
    title: 'River Navigation and Communities',
    subtitle: 'Manu Bio Station → Shintuya Community',
    photoSrc: img('a65349f85234cf32910a7e4a28f442c6d7b9482e'),
    photoAlt: 'Day 4 — River Navigation and Communities',
    caption: 'Family',
    timeline: [
      {
        time: 'Early morning',
        title: 'River Departure',
        desc: 'Boxed breakfast on the move as the family boards a boat on the Alto Madre de Dios River.',
      },
      {
        time: 'Morning',
        title: 'Clay Lick Observation',
        desc: 'A quiet stop to witness vibrant activity at the Mascoitania Parrot Clay Lick.',
      },
      {
        time: 'Midday',
        title: 'Cultural Exchange',
        desc: 'Continue the river journey to the Shintuya Community for a meaningful local connection.',
      },
      {
        time: 'Afternoon',
        title: 'Rainforest Trek',
        desc: 'A soft trek through the jungle to the hidden Shintuya Waterfalls, accompanied by a picnic lunch in nature.',
      },
      {
        time: 'Evening',
        title: 'Journaling & Media',
        desc: 'Return to the lodge for a collaborative evening reflection, organising photos and sharing media discoveries.',
      },
      {
        time: 'Night',
        title: 'Rest',
        desc: 'Dinner and rest at Manu Bio Station.',
      },
    ],
    lodgeBadge: {
      name: 'Manu Bio Station',
      sub: 'Overnight · full board',
    },
  },
  {
    id: 'day5',
    dayNum: '5',
    title: 'Return to Cusco',
    subtitle: 'Manu Bio Station → Wayqecha → Cusco',
    photoSrc: img('89aed3052446f4b34ef4a55900a79aeaea760e2e'),
    photoAlt: 'Day 5 — Return to Cusco',
    caption: 'Bye Manu',
    timeline: [
      {
        time: 'Early morning',
        title: 'Lodge Harvest',
        desc: 'Kids start the day collecting fresh eggs at the lodge, followed by a final family reflection session.',
      },
      {
        time: 'Morning',
        title: 'Retracing the Gradient',
        desc: 'Breakfast at Manu Bio Station before starting the overland road journey back up to Wayqecha.',
      },
      {
        time: 'Midday',
        title: 'Farewell Lunch',
        desc: 'A final celebratory farewell lunch at Wayqecha Lodge to toast the expedition.',
      },
      {
        time: 'Afternoon',
        title: 'Editorial Wrap-Up',
        desc: "Recording the family's summary reel—putting the environmental journalism mission into action.",
      },
      {
        time: 'Evening',
        title: 'Arrival in Cusco',
        desc: 'Closing the overland journey from Wayqecha back to Cusco, concluding the expedition.',
      },
    ],
  },
]

export const ITINERARY_PREVIEW_DEMO_DATA: ExperienceItineraryPreviewData = {
  eyebrow: 'Day by day',
  title: 'A quick look at the journey',
  lead: 'Here’s a snapshot of your 5-day adventure. For full details on timings, movements, meals and where you’ll stay, view the complete day-by-day itinerary.',
  introImage: {
    src: '/wonder-beyond-the-wonder/journeys/family.webp',
    alt: 'Travelers overlooking a misty Andean valley at sunrise',
  },
  days: DAYS,
  primaryCta: {
    label: 'View full day-by-day itinerary →',
    href: '/experiences/detail-demo',
  },
  secondaryCta: {
    prompt: 'Want to know what’s included?',
    label: 'See what’s included →',
    href: '#included',
  },
}

/** Shared header + primary CTA for full-page demos (no secondary included link). */
export function buildItineraryPreviewSectionData(
  days: ExperienceItineraryPreviewData['days'],
): ExperienceItineraryPreviewData {
  return {
    eyebrow: ITINERARY_PREVIEW_DEMO_DATA.eyebrow,
    title: ITINERARY_PREVIEW_DEMO_DATA.title,
    lead: ITINERARY_PREVIEW_DEMO_DATA.lead,
    introImage: ITINERARY_PREVIEW_DEMO_DATA.introImage,
    days,
    primaryCta: ITINERARY_PREVIEW_DEMO_DATA.primaryCta,
  }
}
