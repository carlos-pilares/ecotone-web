/**
 * Manu Field Crew 2027 campaign photography.
 *
 * Masters: `assets/manu-field-crew-2027/`
 * Public AVIF/WebP: `public/manu-field-crew-2027/`
 * Generate: `node scripts/optimizeMfc2027Images.mjs`
 */
import type { JourneyCardImage } from '../wonder-beyond-the-wonder/wonder-images'

const CARD_SIZES = [
  { name: 'mobile' as const, width: 640 },
  { name: 'tablet' as const, width: 900 },
  { name: 'desktop' as const, width: 1024 },
]

const WIDE_SIZES = [
  { name: 'mobile' as const, width: 720 },
  { name: 'tablet' as const, width: 1024 },
  { name: 'desktop' as const, width: 1024 },
]

/** Adventure pillar — raft on rainforest river (Frame 242). */
export const MFC2027_EXPERIENCE_ADVENTURE: JourneyCardImage = {
  basePath: '/manu-field-crew-2027/experience-adventure',
  sizes: CARD_SIZES,
  width: 1024,
  height: 764,
  alt: 'Field crew members on a wooden raft navigating a rainforest river in the Peruvian Amazon',
  objectPosition: 'center 45%',
}

/** Crew mosaic — main left (Frame 235). */
export const MFC2027_CREW_MOSAIC_MAIN: JourneyCardImage = {
  basePath: '/manu-field-crew-2027/crew-mosaic-main',
  sizes: WIDE_SIZES,
  width: 1024,
  height: 634,
  alt: 'Two Manu Field Crew participants smiling in the rainforest, one adjusting a pink cap',
  objectPosition: 'center 40%',
}

/** Crew mosaic — top-right (binoculars fieldwork). */
export const MFC2027_CREW_MOSAIC_TOP: JourneyCardImage = {
  basePath: '/manu-field-crew-2027/crew-mosaic-top',
  sizes: CARD_SIZES,
  width: 1024,
  height: 493,
  alt: 'Field crew members observing wildlife through binoculars in the rainforest',
  objectPosition: 'center 40%',
}

/** Crew mosaic — bottom-right (group / People_Volunteer content, Frame 237). */
export const MFC2027_CREW_MOSAIC_BOTTOM: JourneyCardImage = {
  basePath: '/manu-field-crew-2027/crew-mosaic-bottom',
  sizes: CARD_SIZES,
  width: 1024,
  height: 493,
  alt: 'International Manu Field Crew volunteers posing together at the research station',
  objectPosition: 'center 42%',
}

/** Stay — panoramic Manu Learning Centre (Frame 238). */
export const MFC2027_STAY_PANORAMA: JourneyCardImage = {
  basePath: '/manu-field-crew-2027/stay-panorama',
  sizes: WIDE_SIZES,
  width: 1024,
  height: 435,
  alt: 'Panoramic view of the Manu Learning Centre wooden facilities surrounded by rainforest',
  objectPosition: 'center 55%',
}

/** Stay — accommodation (Frame 239). */
export const MFC2027_STAY_ACCOMMODATION: JourneyCardImage = {
  basePath: '/manu-field-crew-2027/stay-accommodation',
  sizes: CARD_SIZES,
  width: 1024,
  height: 768,
  alt: 'Shared accommodation room with mosquito net and bamboo walls at the Manu Learning Centre',
  objectPosition: 'center center',
}

/** Stay — research station life / phone + field equipment. */
export const MFC2027_STAY_STATION_LIFE: JourneyCardImage = {
  basePath: '/manu-field-crew-2027/stay-station-life',
  sizes: CARD_SIZES,
  width: 1024,
  height: 768,
  alt: 'Field crew members using phones and field equipment during research station work',
  objectPosition: 'center 48%',
}

/** Closing CTA — rainforest exploration group (Explore rainforest master). */
export const MFC2027_CLOSING_CTA: JourneyCardImage = {
  basePath: '/manu-field-crew-2027/closing-cta',
  sizes: [
    { name: 'mobile', width: 720 },
    { name: 'tablet', width: 1100 },
    { name: 'desktop', width: 1400 },
  ],
  width: 1400,
  height: 1050,
  alt: 'Manu Field Crew participants celebrating together on a rainforest trail',
  objectPosition: 'center 42%',
}

/** Stay — shared spaces / dining (Frame 241). */
export const MFC2027_STAY_SHARED_SPACES: JourneyCardImage = {
  basePath: '/manu-field-crew-2027/stay-shared-spaces',
  sizes: CARD_SIZES,
  width: 1024,
  height: 768,
  alt: 'Communal meal service under a thatched pavilion at the Manu Learning Centre',
  objectPosition: 'center 42%',
}

/** Result — Discover (Frame 243). */
export const MFC2027_RESULT_DISCOVER: JourneyCardImage = {
  basePath: '/manu-field-crew-2027/result-discover',
  sizes: CARD_SIZES,
  width: 1024,
  height: 640,
  alt: 'Manu Field Crew volunteers holding yellow-footed tortoises during conservation fieldwork',
  objectPosition: 'center 45%',
}

/** Result — Connect (Frame 244). */
export const MFC2027_RESULT_CONNECT: JourneyCardImage = {
  basePath: '/manu-field-crew-2027/result-connect',
  sizes: CARD_SIZES,
  width: 1024,
  height: 640,
  alt: 'Three Manu Field Crew participants collaborating closely during experiential learning in the rainforest',
  objectPosition: 'center 40%',
}
