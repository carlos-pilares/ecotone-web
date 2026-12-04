/**
 * Conservation Season Experience Detail — local photography.
 *
 * Active inventory: 77 photography slots (Phase 06A.4 Part C) + 4 reserved
 * commercial-section IDs unchanged.
 *
 * Originals: `assets/experience-detail/conservation-season/originals/{SLOT_ID}.*`
 * Public:    `public/experiences/conservation-season-detail/{slot-id}/`
 * Generate:  `node scripts/optimizeConservationSeasonDetailImages.mjs`
 *
 * Assignment is by exact asset slot ID only. No Figma URLs.
 */
import type {
  ExperienceDetailImage,
  ExperienceDetailLocalResponsive,
} from '@/components/experience-detail/types'

const PANEL_SIZES: ExperienceDetailLocalResponsive['sizes'] = [
  { name: 'mobile', width: 900 },
  { name: 'tablet', width: 1400 },
  { name: 'desktop', width: 2200 },
]

const EDITORIAL_SIZES: ExperienceDetailLocalResponsive['sizes'] = [
  { name: 'mobile', width: 800 },
  { name: 'tablet', width: 1200 },
  { name: 'desktop', width: 2000 },
]

const HERO_SIZES: ExperienceDetailLocalResponsive['sizes'] = [
  { name: 'mobile', width: 900 },
  { name: 'tablet', width: 1400 },
  { name: 'desktop', width: 2400 },
]

const STAY_SIZES: ExperienceDetailLocalResponsive['sizes'] = [
  { name: 'mobile', width: 800 },
  { name: 'tablet', width: 1200 },
  { name: 'desktop', width: 1600 },
]

/** Supplied original pixel sizes (Phase 06A.3 inventory). */
const MASTER_SIZE: Record<string, { w: number; h: number }> = {
  'CS-ADD-IMG-01': { w: 3507, h: 2338 },
  'CS-ADD-IMG-02': { w: 3507, h: 2338 },
  'CS-ADD-IMG-03': { w: 3507, h: 2337 },
  'CS-ADD-IMG-04': { w: 3530, h: 2338 },
  'CS-ADD-IMG-05': { w: 2283, h: 2283 },
  'CS-ADD-IMG-06': { w: 3507, h: 2338 },
  'CS-ADD-IMG-07': { w: 3425, h: 2283 },
  'CS-ADD-IMG-08': { w: 3509, h: 2338 },
  'CS-ADD-IMG-09': { w: 3524, h: 2338 },
  'CS-ADD-IMG-10': { w: 6822, h: 2338 },
  'CS-ADD-PANEL': { w: 4145, h: 5527 },
  'CS-D01-IMG-01': { w: 4067, h: 5934 },
  'CS-D01-IMG-02': { w: 3625, h: 2711 },
  'CS-D01-PANEL': { w: 4050, h: 4597 },
  'CS-D02-IMG-01': { w: 3591, h: 2711 },
  'CS-D02-IMG-02': { w: 3625, h: 2692 },
  'CS-D02-PANEL': { w: 4066, h: 4597 },
  'CS-D03-04-IMG-01': { w: 4820, h: 2711 },
  'CS-D03-04-IMG-02': { w: 4045, h: 2711 },
  'CS-D03-04-IMG-03': { w: 3072, h: 4096 },
  'CS-D03-04-IMG-04': { w: 3591, h: 2693 },
  'CS-D03-04-IMG-05': { w: 4795, h: 7193 },
  'CS-D03-04-IMG-06': { w: 4096, h: 2731 },
  'CS-D03-04-IMG-07': { w: 4096, h: 2731 },
  'CS-D03-04-IMG-08': { w: 4097, h: 2731 },
  'CS-D03-04-IMG-09': { w: 4097, h: 2731 },
  'CS-D03-04-IMG-10': { w: 4473, h: 2731 },
  'CS-D03-04-IMG-11': { w: 4097, h: 2731 },
  'CS-D03-04-IMG-12': { w: 2048, h: 2731 },
  'CS-D03-04-IMG-13': { w: 2048, h: 2731 },
  'CS-D03-04-IMG-14': { w: 4096, h: 2731 },
  'CS-D03-04-IMG-15': { w: 4977, h: 3319 },
  'CS-D03-04-IMG-16': { w: 4977, h: 3285 },
  'CS-D03-04-IMG-17': { w: 4096, h: 2731 },
  'CS-D03-04-IMG-18': { w: 4167, h: 2778 },
  'CS-D03-04-PANEL': { w: 4795, h: 2694 },
  'CS-D05-09-IMG-01': { w: 4096, h: 2731 },
  'CS-D05-09-IMG-02': { w: 2087, h: 2783 },
  'CS-D05-09-IMG-03': { w: 4175, h: 2783 },
  'CS-D05-09-IMG-04': { w: 4134, h: 2756 },
  'CS-D05-09-IMG-05': { w: 4134, h: 2756 },
  'CS-D05-09-IMG-06': { w: 4134, h: 2756 },
  'CS-D05-09-PANEL': { w: 4251, h: 4825 },
  'CS-D10-31-IMG-01': { w: 3455, h: 2763 },
  'CS-D10-31-IMG-02': { w: 1799, h: 2763 },
  'CS-D10-31-IMG-03': { w: 2624, h: 3936 },
  'CS-D10-31-PANEL': { w: 4145, h: 2763 },
  'CS-D32-IMG-01': { w: 3507, h: 2341 },
  'CS-D32-PANEL': { w: 4145, h: 3988 },
  'CS-OV-PANEL-01': { w: 4096, h: 2720 },
  'CS-OV-PANEL-02': { w: 4096, h: 2731 },
  'CS-PR-IMG-01': { w: 4096, h: 2712 },
  'CS-PR-IMG-02': { w: 2169, h: 2711 },
  'CS-PR-IMG-03': { w: 4029, h: 2711 },
  'CS-PR-IMG-04': { w: 4096, h: 2731 },
  'CS-PR-IMG-05': { w: 4067, h: 2711 },
  'CS-PR-IMG-06': { w: 4820, h: 2711 },
  'CS-PR-IMG-07': { w: 2624, h: 3936 },
  'CS-PR-IMG-08': { w: 4064, h: 2711 },
  'CS-PR-IMG-09': { w: 4067, h: 2711 },
  'CS-PR-IMG-10': { w: 4067, h: 2711 },
  'CS-PR-IMG-11': { w: 4067, h: 2711 },
  'CS-PR-IMG-12': { w: 4067, h: 2711 },
  'CS-PR-IMG-13': { w: 4269, h: 2711 },
  'CS-PR-IMG-14': { w: 4276, h: 2711 },
  'CS-PR-IMG-15': { w: 4820, h: 2711 },
  'CS-PR-PANEL': { w: 4096, h: 3941 },
  'CS-SP-IMG-01': { w: 4145, h: 2763 },
  'CS-SP-PANEL': { w: 2211, h: 2240 },
}

/** Slots with a supplied original in the originals directory. */
export const CS_SUPPLIED_SLOT_IDS = new Set(Object.keys(MASTER_SIZE))

const ALT: Record<string, string> = {
  'CS-HERO': 'Conservation Season programme hero photograph',
  'CS-OV-PANEL-01':
    'Oxbow lake and regenerating rainforest at the Manu Learning Centre at dusk',
  'CS-OV-PANEL-02':
    'Volunteers identifying specimens beside a butterfly trap at the Manu Learning Centre',
  'CS-PR-PANEL': 'Field boots on a boardwalk at the Manu Learning Centre',
  'CS-PR-IMG-01':
    'Researchers watching birds with scopes and binoculars on a Manu riverbank',
  'CS-PR-IMG-02': 'Parrot in regenerating rainforest canopy',
  'CS-PR-IMG-03': 'Programme briefing on a dry riverbed near the Manu Learning Centre',
  'CS-PR-IMG-04': 'Volunteers working on a research project in regenerating forest',
  'CS-PR-IMG-05': 'Camera-trap photograph of a rainforest mammal recorded during monitoring',
  'CS-PR-IMG-06': 'Field team during terrestrial monitoring at the Manu Learning Centre',
  'CS-PR-IMG-07': 'Researcher raising a baited butterfly trap in regenerating forest',
  'CS-PR-IMG-08': 'Amphibian and reptile monitoring in regenerating forest',
  'CS-PR-IMG-09': 'Herpetology fieldwork at the Manu Learning Centre',
  'CS-PR-IMG-10': 'Station research and monitoring context at the Manu Learning Centre',
  'CS-PR-IMG-11': 'Station biogarden research plot at the Manu Learning Centre',
  'CS-PR-IMG-12': 'Community conservation initiative near the Manu Learning Centre',
  'CS-PR-IMG-13': 'Agroforestry plot with timber and banana crops',
  'CS-PR-IMG-14': 'Agroforestry and community planting context in the buffer zone',
  'CS-PR-IMG-15': 'Local students and teachers on a conservation research visit',
  'CS-D01-PANEL': 'Cusco and the Andes on arrival day for Conservation Season',
  'CS-D01-IMG-01': 'Airport arrival and transfer into Cusco for the programme cohort',
  'CS-D01-IMG-02': 'Shared hostel accommodation in central Cusco',
  'CS-D02-PANEL': 'Orientation day in Cusco with the Conservation Season cohort',
  'CS-D02-IMG-01': 'Programme briefing with the Conservation Season cohort in Cusco',
  'CS-D02-IMG-02': 'Gentle walk through historic Cusco with a local guide',
  'CS-D03-04-PANEL': 'Cloud-forest travel day from Cusco toward the Manu Learning Centre',
  'CS-D03-04-IMG-01':
    'Volunteers and guests gathered at the Manu Learning Centre welcome sign',
  'CS-D03-04-IMG-02': 'Travel day landscape on the route from Cusco to Manu',
  'CS-D03-04-IMG-03':
    'Visitor observing Andean bear displays at the Wayqecha Ukumari interpretation centre',
  'CS-D03-04-IMG-04': 'Wayqecha cloud-forest context during the Bear Centre visit',
  'CS-D03-04-IMG-05': 'Canopy walkway and cloud-forest structure at Wayqecha',
  'CS-D03-04-IMG-06': 'Main building at Wayqecha Biological Station in the cloud forest',
  'CS-D03-04-IMG-07': 'Waterfall along the elevational gradient of the Manu Road',
  'CS-D03-04-IMG-08': 'Andean cock-of-the-rock in cloud forest along the Manu Road',
  'CS-D03-04-IMG-09': 'Cloud-forest lodge overnight on the Manu Road',
  'CS-D03-04-IMG-10': 'Evening at the mid-elevation lodge between Andes and lowland',
  'CS-D03-04-IMG-11': 'Cable trolley crossing above the river near Manu Bio-Lodge',
  'CS-D03-04-IMG-12': 'Laboratory and regeneration plots near Manu Bio-Lodge',
  'CS-D03-04-IMG-13': 'Early foothill birding context on the Manu Road',
  'CS-D03-04-IMG-14': 'Boat travel on the Alto Madre de Dios toward the station',
  'CS-D03-04-IMG-15': 'Arrival lunch at the Manu Learning Centre',
  'CS-D03-04-IMG-16': 'Orientation walk into regenerating forest at the station',
  'CS-D03-04-IMG-17': 'Shared accommodation at the Manu Learning Centre',
  'CS-D03-04-IMG-18': 'Station community life at the Manu Learning Centre',
  'CS-D05-09-PANEL': 'Training week at the Manu Learning Centre',
  'CS-D05-09-IMG-01': 'Emergency first response training at the station',
  'CS-D05-09-IMG-02': 'How the station runs — maintenance and shared work',
  'CS-D05-09-IMG-03': 'Learning field methods on the trail system',
  'CS-D05-09-IMG-04': 'Project protocols and evening training',
  'CS-D05-09-IMG-05': 'Community and project allocation context',
  'CS-D05-09-IMG-06': 'Machuwasi and community project day',
  'CS-D10-31-PANEL': 'Active project involvement in regenerating forest',
  'CS-D10-31-IMG-01': 'Placement rhythm — surveys and data work at the station',
  'CS-D10-31-IMG-02': 'Machuwasi oxbow wetland visit',
  'CS-D10-31-IMG-03': 'Repeated field protocols during the placement',
  'CS-SP-PANEL': 'Shintuya hot springs and waterfall excursion',
  'CS-SP-IMG-01': 'Shintuya waterfall trek through rainforest',
  'CS-ADD-PANEL': 'Refugio Romero in undisturbed primary forest',
  'CS-ADD-IMG-01': 'Journey up the Manu toward Refugio Romero',
  'CS-ADD-IMG-02': 'Sunset over the Manu river from a boat',
  'CS-ADD-IMG-03': 'Jaguar on a fallen trunk in Manu National Park',
  'CS-ADD-IMG-04': 'Giant river otter head above the water at Cocha Salvador',
  'CS-ADD-IMG-05': 'Spider monkey in terra firme forest near Romero',
  'CS-ADD-IMG-06': 'Black caiman at Cocha Salvador',
  'CS-ADD-IMG-07': 'Emperor tamarin with white moustache on a forest trail',
  'CS-ADD-IMG-08': 'Refugio Romero lodge exterior in primary forest',
  'CS-ADD-IMG-09': 'Dining room at Refugio Romero',
  'CS-ADD-IMG-10': 'Bedroom at Refugio Romero',
  'CS-D03-04-IMG-07B': 'Manu Road elevational gradient — carousel frame 2',
  'CS-D03-04-IMG-07C': 'Manu Road elevational gradient — carousel frame 3',
  'CS-D32-PANEL': 'Return journey to Cusco on the Manu Road',
  'CS-D32-IMG-01': 'Ascent through the elevational gradient toward Cusco',
  'CS-D33-PANEL': 'Programme sign-out in Cusco',
  'CS-STAY-MLC': 'Manu Learning Centre accommodation',
  'CS-STAY-COTR': 'Cock of the Rock Lodge accommodation',
  'CS-STAY-MBL': 'Manu Bio-Lodge accommodation',
  'CS-STAY-CUSCO': 'Shared hostel accommodation in Cusco',
}

function sizesFor(slotId: string): ExperienceDetailLocalResponsive['sizes'] {
  if (slotId === 'CS-HERO') return HERO_SIZES
  if (slotId.startsWith('CS-STAY-')) return STAY_SIZES
  if (slotId.includes('PANEL') || slotId.endsWith('-PANEL')) return PANEL_SIZES
  return EDITORIAL_SIZES
}

function localPhoto(slotId: string): ExperienceDetailImage {
  const basePath = `/experiences/conservation-season-detail/${slotId.toLowerCase()}`
  const dims = MASTER_SIZE[slotId]
  return {
    src: `${basePath}/desktop.webp`,
    alt: ALT[slotId] ?? `Conservation Season photograph ${slotId}`,
    assetSlotId: slotId,
    masterWidth: dims?.w ?? null,
    masterHeight: dims?.h ?? null,
    localResponsive: { basePath, sizes: sizesFor(slotId) },
  }
}

/** Pending / missing slot — keeps stable ID for asset review. */
export function csPending(slotId: string, subject?: string): ExperienceDetailImage {
  return {
    src: '',
    alt: '',
    assetSlotId: slotId,
    photographyBrief: subject ? `${slotId}\n${subject}` : slotId,
  }
}

/**
 * Resolve a slot: use local derivatives when an original was supplied,
 * otherwise a labelled placeholder.
 */
export function cs(slotId: string, pendingSubject?: string): ExperienceDetailImage {
  if (CS_SUPPLIED_SLOT_IDS.has(slotId)) return localPhoto(slotId)
  return csPending(slotId, pendingSubject ?? 'Photography pending')
}

export function csHero(): ExperienceDetailImage {
  return cs('CS-HERO', 'Main hero — photography pending')
}
