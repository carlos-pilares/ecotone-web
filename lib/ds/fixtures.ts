import { DS_ROUTES } from '@/lib/ds/routes'
import type { ExperienceCardData } from '@/lib/experienceCardData'

export const DS_MEDIA = {
  heroPoster: '/wonder-beyond-the-wonder/hero/desktop.webp',
  editorial: '/wonder-beyond-the-wonder/editorial/desktop.webp',
  why: '/wonder-beyond-the-wonder/why/why-deeper-connection/desktop.webp',
  panorama: '/manu-field-crew-2027/stay-panorama/desktop.webp',
  experienceA: '/wonder-beyond-the-wonder/journeys/wonder-beyond-the-wonder-card/desktop.webp',
  experienceB: '/wonder-beyond-the-wonder/journeys/wildlife-photography-card/desktop.webp',
  experienceC: '/wonder-beyond-the-wonder/journeys/family-quest-beyond-machu-picchu-card/desktop.webp',
  conservation: '/manu-conservation-volunteer/working-with-team/desktop.webp',
  techA: '/ds/tech/ecodroneview.jpg',
  techB: '/ds/tech/forestwhisper.jpg',
  techC: '/ds/tech/ecospeciesexplorer.jpg',
  articleA: '/ds/latest/camanti.jpg',
  articleB: '/ds/latest/forestwhisper.jpg',
  articleC: '/ds/latest/birds.jpg',
} as const

export const DS_EXPERIENCE_CARDS: ExperienceCardData[] = [
  {
    imageUrl: DS_MEDIA.experienceA,
    imageAlt: 'Guests on a forest trail',
    routeLabel: 'Camanti',
    programTypeLabel: 'Nature journeys',
    title: 'Soqtapata Pristine Immersion',
    description: 'Explore the forest and discover conservation in practice.',
    priceLabel: 'From USD 986',
    href: DS_ROUTES.experiencesDetail.soqtapata,
    durationLabel: '3 days · 2 nights',
    destinationLabel: 'Camanti',
    badgeLabel: 'Nature journeys',
    priceNote: 'per person',
  },
  {
    imageUrl: DS_MEDIA.experienceB,
    imageAlt: 'Cloud forest canopy',
    routeLabel: 'Manu',
    programTypeLabel: 'Nature journeys',
    title: 'Manu Gradient Expedition',
    description: 'Explore the forest along an extraordinary altitudinal gradient.',
    priceLabel: 'From USD —',
    href: DS_ROUTES.experiencesDetail.manuGradient,
    durationLabel: '4 days · 3 nights',
    destinationLabel: 'Manu',
    badgeLabel: 'Classic nature',
    priceNote: 'per person',
  },
  {
    imageUrl: DS_MEDIA.experienceC,
    imageAlt: 'Family walking in the forest',
    routeLabel: 'Manu',
    programTypeLabel: 'Nature journeys',
    title: 'Family Discovery Quest',
    description: 'A guided journey designed for families travelling together.',
    priceLabel: 'Price on request',
    href: DS_ROUTES.experiencesDetail.family,
    durationLabel: '5 days · 4 nights',
    destinationLabel: 'Manu',
    badgeLabel: 'Nature journeys',
    priceNote: 'per person',
  },
  {
    imageUrl: DS_MEDIA.conservation,
    imageAlt: 'Field team at work',
    routeLabel: 'Manu',
    programTypeLabel: 'Conservation',
    title: 'Conservation Season',
    description: 'Join field teams and contribute to ongoing conservation work.',
    priceLabel: 'USD 2,600',
    href: DS_ROUTES.experiencesDetail.conservationSeason,
    durationLabel: '2–8 weeks',
    destinationLabel: 'Manu',
    badgeLabel: 'Conservation',
    priceNote: '4 weeks',
  },
]

export const DS_HOME_NATURE_CARDS: ExperienceCardData[] = [
  DS_EXPERIENCE_CARDS[0],
  {
    ...DS_EXPERIENCE_CARDS[1],
    title: 'Manu Gradient',
    description: 'Follow the transition from cloud forest to lowland rainforest.',
    priceLabel: 'Price on request',
    priceNote: 'Contact our team',
    badgeLabel: 'Nature journeys',
  },
  {
    imageUrl: DS_MEDIA.panorama,
    imageAlt: 'Manu river landscape',
    routeLabel: 'Manu',
    programTypeLabel: 'Nature journeys',
    title: 'Manu Wild Frontier',
    description: 'Venture deeper into the rainforest.',
    priceLabel: 'Price on request',
    href: DS_ROUTES.routes,
    durationLabel: '6 days · 5 nights',
    destinationLabel: 'Manu',
    badgeLabel: 'Nature journeys',
    priceNote: 'Contact our team',
  },
  {
    ...DS_EXPERIENCE_CARDS[2],
    description: 'Explore the forest together at a family-friendly pace.',
    priceNote: 'Contact our team',
  },
]

export const DS_HOME_CONSERVATION_CARDS: ExperienceCardData[] = [
  {
    ...DS_EXPERIENCE_CARDS[3],
    description: 'Join a research station and contribute to ongoing conservation projects.',
    badgeLabel: 'Conservation & field learning',
    priceNote: '4-week programme',
  },
  {
    imageUrl: '/manu-conservation-volunteer/field-data/desktop.webp',
    imageAlt: 'Field data collection',
    routeLabel: 'Manu',
    programTypeLabel: 'Conservation & field learning',
    title: 'Conservation Internship',
    description: 'Develop field research skills through a structured internship.',
    priceLabel: 'Price on request',
    href: '/manu-conservation-volunteer',
    durationLabel: '8–12 weeks',
    destinationLabel: 'Manu',
    badgeLabel: 'Conservation & field learning',
    priceNote: 'Contact our team',
  },
]

export const DS_METRICS = [
  { value: '3', label: 'Routes' },
  { value: '~10', label: 'Experiences' },
  { value: '1,000+', label: 'Impact metric' },
  { value: '4.9 ★', label: 'Guest rating' },
]

export const DS_REVIEWS = [
  {
    quote: 'An incredible introduction to the rainforest. Our guide made every walk feel like a new discovery.',
    name: 'Emily R.',
    category: 'Manu Gradient Expedition',
    source: 'Illustrative review',
  },
  {
    quote: 'We loved waking up to the sounds of the forest and learning about the research happening around us.',
    name: 'Daniel M.',
    category: 'Soqtapata Rainforest Immersion',
    source: 'Illustrative review',
  },
  {
    quote: 'A wonderful experience for our family. The team made us feel welcome from the very first day.',
    name: 'Sarah L.',
    category: 'Family Discovery Quest',
    source: 'Illustrative review',
  },
  {
    quote: 'Being part of the fieldwork gave me a completely new perspective on conservation.',
    name: 'Alex T.',
    category: 'Conservation programme',
    source: 'Illustrative review',
  },
]

export const DS_FEATURED_QUOTES = [
  {
    quote: '“Breathtaking place with amazing people that changed my way of travelling and understanding nature.”',
    attribution: 'Guest testimonial · attribution pending',
  },
  {
    quote: '“The forest, the guides and the pace of the journey stayed with us long after we returned.”',
    attribution: 'Guest testimonial · attribution pending',
  },
  {
    quote: '“We came for wildlife and left with a clearer sense of how conservation work actually happens.”',
    attribution: 'Guest testimonial · attribution pending',
  },
]

export const DS_TECH = [
  {
    title: 'EcoDroneView®',
    description:
      'A journey beyond the trails, soaring above the canopy and exploring remote landscapes inaccessible by foot.',
    imageUrl: DS_MEDIA.techA,
    imageAlt: 'Guest wearing a virtual reality headset in the forest',
  },
  {
    title: 'ForestWhisper®',
    description:
      'Immerse yourself in the rainforest’s enchanting sounds through premium 360° microphones and high-fidelity headphones.',
    imageUrl: DS_MEDIA.techB,
    imageAlt: 'Guest listening with headphones in the forest',
  },
  {
    title: 'EcoSpeciesExplorer®',
    description:
      'This comprehensive platform reveals incredible species found in our conservation destinations. Live on iOS.',
    imageUrl: DS_MEDIA.techC,
    imageAlt: 'EcoSpeciesExplorer on a phone',
  },
]

export const DS_ARTICLES = [
  {
    meta: 'Conservation · 5 min',
    title: 'Why we choose Camanti: the last cloud forest nobody talks about',
    href: DS_ROUTES.journal,
    imageUrl: DS_MEDIA.articleA,
    imageAlt: 'Guests at a forest waterfall',
  },
  {
    meta: 'Technology · 4 min',
    title: 'How ForestWhisper® changes the way you hear the jungle',
    href: DS_ROUTES.journal,
    imageUrl: DS_MEDIA.articleB,
    imageAlt: 'Guest listening in the forest',
  },
  {
    meta: 'Birds · 3 min',
    title: '5 birds you can only see in the Manu Reserve',
    href: DS_ROUTES.journal,
    imageUrl: DS_MEDIA.articleC,
    imageAlt: 'Guest photographing the forest at dusk',
  },
]

export const DS_PARTNERS = [
  { name: 'Herpiro', src: '/ds/partners/herpiro.png', width: 148, height: 73.852, crop: 'herpiro' as const },
  { name: 'Soqtapata', src: '/ds/partners/soqtapata.png', width: 66.896, height: 84 },
  { name: 'crees', src: '/ds/partners/crees.svg', width: 148.001, height: 40.397, flipY: true },
  { name: 'Crees Manu', src: '/ds/partners/crees-manu.svg', width: 148, height: 38 },
  { name: 'ACCA', src: '/ds/partners/acca.png', width: 84, height: 84 },
  { name: 'UDEP', src: '/ds/partners/udep.svg', width: 148, height: 56 },
  { name: 'B Corp', src: '/ds/partners/b-corp.png', width: 57.534, height: 84 },
  { name: 'ATTA', src: '/ds/partners/atta.png', width: 148, height: 43.013 },
  { name: 'Agencia registrada', src: '/ds/partners/agencia-registrada.png', width: 148, height: 61.667 },
  { name: 'PROMPERÚ', src: '/ds/partners/promperu.png', width: 148, height: 63.709 },
  { name: 'Protégeme', src: '/ds/partners/protegeme.png', width: 63.186, height: 84, crop: 'protegeme' as const },
  { name: 'Chico Alpaca', src: '/ds/partners/chico-alpaca.png', width: 122.034, height: 84 },
  { name: 'Höseg', src: '/ds/partners/hoseg.png', width: 148, height: 52.91 },
  { name: 'Senderos', src: '/ds/partners/senderos.png', width: 148, height: 66.137 },
  { name: 'LATA', src: '/ds/partners/lata.png', width: 138.023, height: 84 },
  { name: 'The Long Run', src: '/ds/partners/the-long-run.png', width: 84, height: 84 },
]
