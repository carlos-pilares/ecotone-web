import type { ExperienceCardData } from '@/lib/experienceCardData'
import { DS_TECH } from '@/lib/ds/fixtures'
import { DS_ROUTES } from '@/lib/ds/routes'
import { v2DesktopSrc } from '@/lib/v2/picture'

export const V2_HOME_MEDIA = {
  ourPurpose: '/v2/home/our-purpose',
  natureSpi3d2n: '/v2/home/nature/spi-3d2n',
  natureMg4d3n: '/v2/home/nature/mg-4d3n',
  natureSpi4d3n: '/v2/home/nature/spi-4d3n',
  natureAcf3d2n: '/v2/home/nature/acf-3d2n',
  conservationVolunteer: '/v2/home/conservation/volunteer',
  conservationInternship: '/v2/home/conservation/internship',
  techEcodroneview: '/v2/home/tech/ecodroneview',
  techForestwhisper: '/v2/home/tech/forestwhisper',
  techEcospecies: '/v2/home/tech/ecospecies',
  travelBig: '/v2/home/travel/big',
  travelSmall1: '/v2/home/travel/small-1',
  travelSmall2: '/v2/home/travel/small-2',
  reserve: '/v2/home/reserve',
} as const

export const V2_ABOUT_MEDIA = {
  hero: '/v2/about/hero',
  whoWeAre: '/v2/about/who-we-are',
  ecotoneCrees: '/v2/about/ecotone-crees',
  different: '/v2/about/different',
  ourWay: '/v2/about/our-way',
  jose: '/v2/about/people/jose',
  carlos: '/v2/about/people/carlos',
  quinn: '/v2/about/people/quinn',
  igor: '/v2/about/people/igor',
  reserve: '/v2/about/reserve',
} as const

export const V2_HOME_NATURE_CARDS: ExperienceCardData[] = [
  {
    imageUrl: v2DesktopSrc(V2_HOME_MEDIA.natureSpi3d2n),
    imageBase: V2_HOME_MEDIA.natureSpi3d2n,
    imageAlt: 'Guests swimming in a clear forest pool',
    routeLabel: 'Camanti Route',
    programTypeLabel: 'Nature journeys',
    title: 'Soqtapata Pristine Immersion 3D/2N',
    description:
      'A condensed yet immersive journey designed for travellers seeking a meaningful encounter with the Tropical Andes, one of the most biodiverse regions on Earth.',
    priceLabel: 'From USD 1,200',
    href: DS_ROUTES.experiencesDetail.soqtapata,
    durationLabel: '3 days · 2 nights',
    destinationLabel: 'Camanti Route',
    badgeLabel: 'Nature journeys',
    priceNote: 'per person',
  },
  {
    imageUrl: v2DesktopSrc(V2_HOME_MEDIA.natureMg4d3n),
    imageBase: V2_HOME_MEDIA.natureMg4d3n,
    imageAlt: 'Guests riding a canopy cable car through the forest',
    routeLabel: 'Manu Road',
    programTypeLabel: 'Nature journeys',
    title: 'Manu Gradient Expedition 4D/3N',
    description:
      'Ideal for nature-focused travellers, photographers and naturalists who value observation, landscape reading and biodiversity over fast-paced sightseeing.',
    priceLabel: 'From USD 2,190',
    href: DS_ROUTES.experiencesDetail.manuGradient,
    durationLabel: '4 days · 3 nights',
    destinationLabel: 'Manu Road',
    badgeLabel: 'Nature journeys',
    priceNote: 'per person',
  },
  {
    imageUrl: v2DesktopSrc(V2_HOME_MEDIA.natureSpi4d3n),
    imageBase: V2_HOME_MEDIA.natureSpi4d3n,
    imageAlt: 'Guests at a forest waterfall and natural pool',
    routeLabel: 'Camanti Route',
    programTypeLabel: 'Nature journeys',
    title: 'Soqtapata Pristine Immersion 4D/3N',
    description:
      'An immersive four days journey designed for travellers seeking a meaningful encounter with the Tropical Andes, one of the most biodiverse regions on Earth.',
    priceLabel: 'From USD 1,450',
    href: DS_ROUTES.experiencesDetail.soqtapata4d3n,
    durationLabel: '4 days · 3 nights',
    destinationLabel: 'Camanti Route',
    badgeLabel: 'Nature journeys',
    priceNote: 'per person',
  },
  {
    imageUrl: v2DesktopSrc(V2_HOME_MEDIA.natureAcf3d2n),
    imageBase: V2_HOME_MEDIA.natureAcf3d2n,
    imageAlt: 'Guests crossing a hanging bridge through the canopy',
    routeLabel: 'Manu Road',
    programTypeLabel: 'Nature journeys',
    title: 'Andean Cloud Forest 3D/2N',
    description:
      'A focused immersion into the sensitive and biodiverse transition between the high Andes and the Amazon basin.',
    priceLabel: 'From USD 1,630',
    href: DS_ROUTES.experiencesDetail.andeanCloudForest,
    durationLabel: '3 days · 2 nights',
    destinationLabel: 'Manu Road',
    badgeLabel: 'Nature journeys',
    priceNote: 'per person',
  },
]

export const V2_HOME_CONSERVATION_CARDS: ExperienceCardData[] = [
  {
    imageUrl: v2DesktopSrc(V2_HOME_MEDIA.conservationVolunteer),
    imageBase: V2_HOME_MEDIA.conservationVolunteer,
    imageAlt: 'Conservation volunteers measuring a tree in the rainforest',
    routeLabel: 'Manu Core',
    programTypeLabel: 'Conservation & field learning',
    title: 'Conservation Volunteer',
    description:
      'Live and work alongside conservation researchers and community‑development staff in one of the world’s most biodiverse reserves.',
    priceLabel: 'From USD 2,000',
    href: DS_ROUTES.experiencesDetail.conservationVolunteer,
    durationLabel: '2, 4 or 6 weeks',
    destinationLabel: 'Manu Learning Centre',
    badgeLabel: 'Conservation & field learning',
    priceNote: 'per person',
  },
  {
    imageUrl: v2DesktopSrc(V2_HOME_MEDIA.conservationInternship),
    imageBase: V2_HOME_MEDIA.conservationInternship,
    imageAlt: 'Conservation interns recording field observations',
    routeLabel: 'Manu Core',
    programTypeLabel: 'Conservation & field learning',
    title: 'Conservation Internship',
    description:
      'Our programme offers a structured, immersive learning experience for those eager to support real conservation efforts and sustainable development.',
    priceLabel: 'From USD 6,200',
    href: DS_ROUTES.experiencesDetail.conservationInternship,
    durationLabel: '3 & 6 months',
    destinationLabel: 'Manu Learning Centre',
    badgeLabel: 'Conservation & field learning',
    priceNote: 'per person',
  },
]

export const V2_HOME_TECH = [
  {
    ...DS_TECH[0],
    imageUrl: v2DesktopSrc(V2_HOME_MEDIA.techEcodroneview),
    imageBase: V2_HOME_MEDIA.techEcodroneview,
    imageAlt: 'Guest wearing an EcoDroneView headset in the forest',
  },
  {
    ...DS_TECH[1],
    imageUrl: v2DesktopSrc(V2_HOME_MEDIA.techForestwhisper),
    imageBase: V2_HOME_MEDIA.techForestwhisper,
    imageAlt: 'Guest recording rainforest sound with ForestWhisper',
  },
  {
    ...DS_TECH[2],
    imageUrl: v2DesktopSrc(V2_HOME_MEDIA.techEcospecies),
    imageBase: V2_HOME_MEDIA.techEcospecies,
    imageAlt: 'EcoSpeciesExplorer app on two phones',
  },
]
