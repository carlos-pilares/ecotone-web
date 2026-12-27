import { DS_MEDIA } from '@/lib/ds/fixtures'
import { DS_ROUTES } from '@/lib/ds/routes'

export type DsMenuEntry = {
  href: string
  context: string
  title: string
  detail: string
  imageUrl: string
  imageAlt: string
}

export type DsMenuCategory = {
  id: string
  label: string
  viewAllLabel: string
  viewAllHref: string
  entries: DsMenuEntry[]
}

export type DsLodgeGroup = {
  id: string
  label: string
  entries: DsMenuEntry[]
}

export const DS_NAV_LINKS = [
  { id: 'experiences', label: 'Experiences', href: DS_ROUTES.experiences, expandable: true },
  { id: 'lodges', label: 'Lodges', href: DS_ROUTES.lodges.soqtapata, expandable: true },
  { id: 'explore', label: 'Explore', href: DS_ROUTES.routes, expandable: false },
  { id: 'about', label: 'About', href: DS_ROUTES.about, expandable: false },
  { id: 'blog', label: 'Blog', href: DS_ROUTES.journal, expandable: false },
] as const

export const DS_EXPERIENCE_CATEGORIES: DsMenuCategory[] = [
  {
    id: 'nature',
    label: 'Nature journeys',
    viewAllLabel: 'All nature journeys',
    viewAllHref: DS_ROUTES.experiences,
    entries: [
      {
        href: DS_ROUTES.experiencesDetail.soqtapata,
        context: 'Camanti Route · 3 days',
        title: 'Soqtapata Pristine Immersion',
        detail: 'From USD 986',
        imageUrl: DS_MEDIA.experienceA,
        imageAlt: 'Soqtapata forest trail',
      },
      {
        href: DS_ROUTES.experiencesDetail.manuGradient,
        context: 'Manu Road · 4 days',
        title: 'Manu Gradient',
        detail: 'Price on request',
        imageUrl: DS_MEDIA.experienceB,
        imageAlt: 'Manu cloud forest',
      },
      {
        href: DS_ROUTES.routes,
        context: 'Manu Core · 6 days',
        title: 'Manu Wild Frontier',
        detail: 'Price on request',
        imageUrl: DS_MEDIA.panorama,
        imageAlt: 'Manu river landscape',
      },
    ],
  },
  {
    id: 'conservation',
    label: 'Conservation & field learning',
    viewAllLabel: 'All conservation programmes',
    viewAllHref: DS_ROUTES.experiencesDetail.conservationSeason,
    entries: [
      {
        href: DS_ROUTES.experiencesDetail.conservationSeason,
        context: 'Manu · 2–8 weeks',
        title: 'Conservation Season',
        detail: 'USD 2,600',
        imageUrl: DS_MEDIA.conservation,
        imageAlt: 'Conservation field team',
      },
      {
        href: '/manu-conservation-volunteer',
        context: 'Manu Learning Centre',
        title: 'Conservation Internship',
        detail: 'Price on request',
        imageUrl: '/manu-conservation-volunteer/field-data/desktop.webp',
        imageAlt: 'Field data collection',
      },
    ],
  },
]

export const DS_LODGE_GROUPS: DsLodgeGroup[] = [
  {
    id: 'camanti',
    label: 'Camanti Route',
    entries: [
      {
        href: DS_ROUTES.lodges.soqtapata,
        context: 'Camanti Route · Research station',
        title: 'Soqtapata Lodge',
        detail: 'Protected forest · Camanti',
        imageUrl: '/ds/menu/soqtapata-lodge.webp',
        imageAlt: 'Soqtapata Lodge forest path',
      },
    ],
  },
  {
    id: 'manu-road',
    label: 'Manu Road',
    entries: [
      {
        href: DS_ROUTES.lodges.wayqecha,
        context: 'Cloud forest · Paucartambo',
        title: 'Wayqecha',
        detail: 'Research station',
        imageUrl: '/ds/menu/wayqecha.webp',
        imageAlt: 'Wayqecha cloud forest',
      },
      {
        href: DS_ROUTES.lodges.manuBioLodge,
        context: 'Andes–Amazon foothills',
        title: 'Manu Bio-Lodge',
        detail: 'Forest lodge · Pilcopata',
        imageUrl: '/ds/menu/manu-bio-lodge.webp',
        imageAlt: 'Manu Bio-Lodge in the forest',
      },
      {
        href: DS_ROUTES.lodges.manuLearningCentre,
        context: 'Lowland rainforest',
        title: 'Manu Learning Centre',
        detail: 'Research station',
        imageUrl: '/ds/menu/manu-learning-centre.webp',
        imageAlt: 'Manu Learning Centre aerial view',
      },
    ],
  },
  {
    id: 'manu-core',
    label: 'Manu Core',
    entries: [
      {
        href: DS_ROUTES.lodges.romero,
        context: 'Lowland rainforest',
        title: 'Romero Rainforest Lodge',
        detail: 'Forest lodge',
        imageUrl: '/ds/menu/romero-rainforest-lodge.webp',
        imageAlt: 'Romero Rainforest Lodge at dusk',
      },
    ],
  },
]

export const DS_LODGE_LINKS = [
  { label: 'Soqtapata Lodge', href: DS_ROUTES.lodges.soqtapata },
  { label: 'Manu Bio-Lodge', href: DS_ROUTES.lodges.manuBioLodge },
  { label: 'Manu Learning Centre', href: DS_ROUTES.lodges.manuLearningCentre },
  { label: 'Wayqecha', href: DS_ROUTES.lodges.wayqecha },
  { label: 'Romero', href: DS_ROUTES.lodges.romero },
]
