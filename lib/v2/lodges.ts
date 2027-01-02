import type { ExperienceGalleryPhoto } from '@/components/ds/ExperienceGalleryOverlay'
import type { LodgeAccommodationCard } from '@/components/ds/LodgeAccommodation'
import type { MediaRailItem } from '@/components/ds/MediaRail'
import type { EcotoneFaqItem } from '@/components/ui/EcotoneFaqList'
import { v2DesktopSrc } from '@/lib/v2/picture'

export type LodgeGallery = {
  id: string
  title: string
  photos: ExperienceGalleryPhoto[]
}

export type LodgeNavSection = {
  id: string
  label: string
}

export type LodgeDetailData = {
  slug: string
  cmsSlug: string
  lodgeRef: string
  name: string
  galleryTitle: string
  galleries: LodgeGallery[]
  hero: {
    eyebrow: string
    title: string
    body: string
    imageBase: string
    imageAlt: string
  }
  features: { title: string; body: string; icon: string; iconWidth?: number; iconHeight?: number }[]
  life: {
    eyebrow: string
    headline: string
    body: string
    imageBase: string
    imageAlt: string
  }
  location: {
    eyebrow: string
    headline: string
    lede: string
    mapBase: string
    mapAlt: string
    mapsHref?: string
    arrivalBase: string
    arrivalAlt: string
    arrivalLead: string
    arrivalBody: string
    steps: { title: string; body: string; icon: string }[]
  }
  accommodation: {
    eyebrow: string
    headline: string
    body: string
    note: string
    cards: LodgeAccommodationCard[]
  }
  facilities: {
    eyebrow: string
    headline: string
    lede: string
    galleryId: string
    items: MediaRailItem[]
  }
  science: {
    eyebrow: string
    headline: string
    lede: string
    metrics: { value: string; title: string }[]
    methods: { title: string; body: string; iconSrc?: string }[]
    note: string
    showCard: boolean
    cardEyebrow?: string
    cardTitle?: string
    cardDescription?: string
    cardHref?: string
  }
  banner: {
    title: string
    description: string
  }
  inclusions: { title: string; body: string; icon: string }[]
  showReviews: boolean
  faq: {
    eyebrow: string
    headline: string
    lede: string
    items: EcotoneFaqItem[]
  }
  booking: {
    imageBase: string
    imageAlt: string
    eyebrow: string
    headline: string
    body: string
    showStartingPrice: boolean
    facts: { label: string; value: string }[]
    primaryLabel: string
    primaryHref?: string
    enquire: boolean
    navCtaLabel: string
  }
}

function media(slug: string, id: string) {
  return `/v2/lodges/${slug}/${id}`
}

function photo(slug: string, id: string, alt: string, caption: string): ExperienceGalleryPhoto {
  return { imageBase: media(slug, id), alt, caption }
}

const SOQTAPATA = 'soqtapata'
const ROMERO = 'romero'
const MBL = 'mbl'
const MLC = 'mlc'
const WAYQECHA = 'wayqecha'

export const SOQTAPATA_LODGE: LodgeDetailData = {
  slug: SOQTAPATA,
  cmsSlug: 'soqtapata-lodge',
  lodgeRef: 'lodge-soqtapata',
  name: 'Soqtapata Lodge',
  galleryTitle: 'Soqtapata · Camanti',
  hero: {
    eyebrow: 'CAMANTI ROUTE · RESEARCH STATION · B CORP',
    title: 'Soqtapata Lodge',
    body: 'A protected cloud forest in the Tropical Andes where conservation, science and immersive nature travel come together.',
    imageBase: media(SOQTAPATA, 'hero'),
    imageAlt: 'Forested mountain valley in the Soqtapata reserve',
  },
  features: [
    { title: '7 rooms', body: '1 cottage · 6 double', icon: '/ds/icons/bungalow.svg' },
    { title: 'Max 14', body: 'Guests total', icon: '/ds/icons/people.svg' },
    { title: '~4.5h', body: 'From Cusco', icon: '/ds/icons/4x4.svg' },
    { title: '900 m.a.s.l.', body: 'Altitude', icon: '/ds/icons/location-feature.svg' },
    { title: 'Cloud forest', body: 'Ecosystem', icon: '/ds/icons/ecosystem.svg' },
    { title: 'B Corp', body: 'HERPIRO certified', icon: '/ds/icons/b-corp-dark.svg', iconWidth: 27, iconHeight: 40 },
  ],
  life: {
    eyebrow: 'LIFE AT THE LODGE',
    headline: 'The forest, your home',
    body: 'Wake to the sounds of the cloud forest, share meals at the lodge and explore the trails with people who know this landscape intimately. Soqtapata is the only accommodation within the 9,618-hectare reserve, beside the CIDS research station.',
    imageBase: media(SOQTAPATA, 'life'),
    imageAlt: 'Soqtapata Lodge buildings with green roofs in the cloud forest',
  },
  location: {
    eyebrow: 'LOCATION & ACCESS',
    headline: 'Far from the ordinary',
    lede: 'Where the Tropical Andes descend towards the Amazon — a lodge within the Soqtapata conservation reserve.',
    mapBase: media(SOQTAPATA, 'map'),
    mapAlt: 'Regional map showing Cusco, Camanti and Soqtapata',
    mapsHref: 'https://maps.app.goo.gl/hm8f3Njrq74612ZM6',
    arrivalBase: media(SOQTAPATA, 'access'),
    arrivalAlt: 'Guests walking a forest trail beside a stream',
    arrivalLead: 'A different kind of arrival.',
    arrivalBody: 'Journey from Cusco into the Tropical Andes, before entering the reserve on foot.',
    steps: [
      { title: 'Approx. 4.5 hours from Cusco', body: 'Road journey to Camanti', icon: '/ds/icons/4x4.svg' },
      { title: '45-minute forest walk', body: 'Guided access to the lodge', icon: '/ds/icons/hiker.svg' },
    ],
  },
  accommodation: {
    eyebrow: 'WHERE YOU’LL SLEEP',
    headline: 'Accommodation options',
    body: '7 rooms total — 1 private cottage and 6 double rooms. All meals, guides, and transport included in every experience.',
    note: 'Cottage subject to availability; book early. Max 2 guests per room.',
    cards: [
      {
        imageUrl: v2DesktopSrc(media(SOQTAPATA, 'cottage-2')),
        imageAlt: 'Private cottage bedroom at Soqtapata Lodge',
        imageBase: media(SOQTAPATA, 'cottage-2'),
        eyebrow: '1 cottage · Up to 2 guests',
        title: 'Private Cottage',
        description: 'Private bath · Hot shower · Queen bed',
      },
      {
        imageUrl: v2DesktopSrc(media(SOQTAPATA, 'room-2')),
        imageAlt: 'Double room with two beds at Soqtapata Lodge',
        imageBase: media(SOQTAPATA, 'room-2'),
        eyebrow: '6 rooms · Up to 2 guests',
        title: 'Double Room',
        description: 'Private room · Shared bathroom · Hot shower',
      },
    ],
  },
  facilities: {
    eyebrow: 'FACILITIES',
    headline: 'Common areas & amenities',
    lede: 'The lodge was designed to blur the boundary between indoors and the forest. Most guests spend their evenings on the main terrace — the forest sounds do the rest.',
    galleryId: 'Common areas & amenities',
    items: [
      {
        title: 'Covered terrace.',
        body: 'Open common area under the lodge roof.',
        imageUrl: v2DesktopSrc(media(SOQTAPATA, 'gallery-3')),
        imageAlt: 'Covered terrace at Soqtapata Lodge',
        imageBase: media(SOQTAPATA, 'gallery-3'),
      },
      {
        title: 'Dining room.',
        body: 'Shared meals at the lodge.',
        imageUrl: v2DesktopSrc(media(SOQTAPATA, 'gallery-4')),
        imageAlt: 'Dining room at Soqtapata Lodge',
        imageBase: media(SOQTAPATA, 'gallery-4'),
      },
      {
        title: 'Set tables.',
        body: 'The dining room prepared for guests.',
        imageUrl: v2DesktopSrc(media(SOQTAPATA, 'gallery-6')),
        imageAlt: 'Dining tables set at Soqtapata Lodge',
        imageBase: media(SOQTAPATA, 'gallery-6'),
      },
      {
        title: 'Covered walkway.',
        body: 'Paths connecting the lodge buildings.',
        imageUrl: v2DesktopSrc(media(SOQTAPATA, 'gallery-2')),
        imageAlt: 'Covered walkway and lodge buildings',
        imageBase: media(SOQTAPATA, 'gallery-2'),
      },
      {
        title: 'Lodge buildings.',
        body: 'Buildings and forest around the lodge.',
        imageUrl: v2DesktopSrc(media(SOQTAPATA, 'gallery-8')),
        imageAlt: 'Soqtapata Lodge buildings in the forest',
        imageBase: media(SOQTAPATA, 'gallery-8'),
      },
      {
        title: 'Reserve from above.',
        body: 'Aerial view of the lodge clearing.',
        imageUrl: v2DesktopSrc(media(SOQTAPATA, 'gallery-1')),
        imageAlt: 'Aerial view of Soqtapata Lodge in the forest',
        imageBase: media(SOQTAPATA, 'gallery-1'),
      },
    ],
  },
  galleries: [
    {
      id: 'Private Cottage',
      title: 'Soqtapata · Camanti',
      photos: [
        photo(SOQTAPATA, 'cottage-1', 'Cottage bedroom with wardrobe, chair and windows', 'Private Cottage · Bedroom'),
        photo(SOQTAPATA, 'cottage-2', 'Cottage bed with folded towels', 'Private Cottage · Bed'),
        photo(SOQTAPATA, 'cottage-3', 'Cottage bed, chair and wooden walls', 'Private Cottage · Room'),
        photo(SOQTAPATA, 'cottage-4', 'Cottage bedroom opening to the forest', 'Private Cottage · Forest view'),
        photo(SOQTAPATA, 'cottage-5', 'Cottage bathroom with shower, basin and towels', 'Private Cottage · Bathroom'),
        photo(SOQTAPATA, 'cottage-6', 'Cottage corner with a chair and woven basket', 'Private Cottage · Seating'),
        photo(SOQTAPATA, 'cottage-7', 'Cottage wall with mirrors and carved figures', 'Private Cottage · Details'),
        photo(SOQTAPATA, 'cottage-8', 'Cottage seating area beside a hammock', 'Private Cottage · Lounge'),
        photo(SOQTAPATA, 'cottage-9', 'Hammock in front of the cottage window', 'Private Cottage · Hammock'),
        photo(SOQTAPATA, 'cottage-10', 'Cottage basin with a Soqtapata towel', 'Private Cottage · Basin'),
      ],
    },
    {
      id: 'Double Room',
      title: 'Soqtapata · Camanti',
      photos: [
        photo(SOQTAPATA, 'room-1', 'Double room bed with towels and a bedside table', 'Double Room · Bed'),
        photo(SOQTAPATA, 'room-2', 'Double room with two beds', 'Double Room · Beds'),
        photo(SOQTAPATA, 'room-3', 'Double room bed beside a glass door', 'Double Room · Interior'),
        photo(SOQTAPATA, 'room-4', 'Double room beds and bedside table', 'Double Room · Beds'),
      ],
    },
    {
      id: 'Common areas & amenities',
      title: 'Soqtapata · Camanti',
      photos: [
        photo(SOQTAPATA, 'gallery-1', 'Aerial view of the lodge clearing', 'Reserve · Aerial view'),
        photo(SOQTAPATA, 'gallery-2', 'Covered walkway and lodge buildings', 'Lodge · Walkway'),
        photo(SOQTAPATA, 'gallery-3', 'Covered terrace at the lodge', 'Common areas · Terrace'),
        photo(SOQTAPATA, 'gallery-4', 'Dining room tables', 'Common areas · Dining'),
        photo(SOQTAPATA, 'gallery-5', 'Mats, blocks and cushions in a wooden corner', 'Common areas · Equipment'),
        photo(SOQTAPATA, 'gallery-6', 'Dining tables set for a meal', 'Common areas · Dining tables'),
        photo(SOQTAPATA, 'gallery-7', 'Covered walkway beside the lodge', 'Common areas · Walkway'),
        photo(SOQTAPATA, 'gallery-8', 'Lodge buildings in the forest', 'Reserve · Lodge buildings'),
        photo(SOQTAPATA, 'gallery-9', 'Stone steps and path on the grounds', 'Common areas · Path'),
      ],
    },
  ],
  science: {
    eyebrow: 'CIDS RESEARCH CENTRE',
    headline: 'Science is part of the stay',
    lede: 'CIDS — the Conservation, Investigation & Development Station — operates adjacent to the lodge. Guests can visit active research projects, meet resident biologists, and understand the conservation work that their booking funds.',
    metrics: [
      { value: '9,618 ha', title: 'Hectares protected' },
      { value: '10+', title: 'Active research projects' },
      { value: '300+', title: 'Bird species recorded' },
    ],
    methods: [
      {
        title: 'Wildlife monitoring & tracking',
        body: 'Camera traps and bioacoustic monitoring of spectacled bear, puma and woolly monkey.',
        iconSrc: '/ds/icons/camera.svg',
      },
      {
        title: 'Herpetology studies',
        body: 'Reptile and amphibian surveys — HERPIRO’s founding research focus. Night walks include active species ID.',
        iconSrc: '/ds/icons/science.svg',
      },
    ],
    note: 'Every booking directly funds ongoing conservation operations at CIDS.',
    showCard: true,
    cardEyebrow: 'SOQTAPATA · SCIENCE & DATA',
    cardTitle: 'Discover the research behind your stay.',
    cardDescription: 'Explore Soqtapata’s research projects, biodiversity monitoring and conservation work.',
    cardHref: 'https://www.soqtapata.com/cids',
  },
  banner: {
    title: 'Design your own journey.',
    description: 'Create a personalised stay at Soqtapata around your interests, pace and travel dates.',
  },
  inclusions: [
    { title: 'Full board meals', body: 'Breakfast, lunch & dinner. Fresh local ingredients.', icon: '/ds/icons/dining.svg' },
    { title: 'Expert naturalist guide', body: 'Certified bilingual naturalist all day.', icon: '/ds/icons/binoculars.svg' },
    { title: 'Private 4x4 transport', body: 'Pickup & return from Cusco.', icon: '/ds/icons/4x4.svg' },
    { title: 'Rubber boots', body: 'Provided at the lodge.', icon: '/ds/icons/hiker.svg' },
    { title: 'CIDS station access', body: 'Visit active conservation research.', icon: '/ds/icons/science.svg' },
    { title: 'Satellite WiFi', body: 'Limited — common area only.', icon: '/ds/icons/information.svg' },
    { title: 'Hot showers', body: 'Hot water.', icon: '/ds/icons/information.svg' },
    { title: 'Nature library', body: 'Field guides, species books & maps.', icon: '/ds/icons/book.svg' },
    { title: 'Filtered drinking water', body: 'Available throughout the day.', icon: '/ds/icons/information.svg' },
  ],
  showReviews: true,
  faq: {
    eyebrow: 'COMMON QUESTIONS',
    headline: 'About Soqtapata Lodge',
    lede: 'Everything you need to know before arriving.',
    items: [
      {
        question: 'Is there electricity and hot water?',
        answer:
          'Yes — solar-powered electricity with 220V outlets in each room for phone and camera charging. Hot water showers are available all day, heated by solar panels. Evening lighting throughout the lodge and common areas.',
      },
      {
        question: 'Can I visit the lodge without booking an experience?',
        answer:
          'No — the lodge is only accessible through one of our programs. This is to protect the reserve and ensure every guest has a guide. The shortest program is 3 days / 2 nights (Soqtapata Pristine Immersion).',
      },
      {
        question: 'What is the fitness level required?',
        answer:
          'Moderate. The walk from the trailhead to the lodge is 45 minutes over uneven terrain. Daily trails vary — some are gentle, others more demanding. A reasonable level of fitness is expected. Minimum age is 8 years.',
      },
      {
        question: 'Is the lodge suitable for families with children?',
        answer:
          'Yes — from age 8. Families often find the lodge environment extraordinary for children. The guides are experienced with young guests and adapt the pace accordingly. The Soqtapata 3D/2N program is the most popular for families.',
      },
      {
        question: 'What should I pack for the lodge?',
        answer:
          "Rubber boots and rain gear are provided. Bring: quick-dry trousers, warm mid-layer fleece (temperatures drop at night at 1,200 m), waterproof jacket, insect repellent (DEET), sunscreen, binoculars, headlamp, and camera. Pack light — you're walking 45 minutes with your bag.",
      },
    ],
  },
  booking: {
    imageBase: media(SOQTAPATA, 'stay'),
    imageAlt: 'Sunset over the mountains around Soqtapata',
    eyebrow: 'READY TO STAY HERE?',
    headline: 'Choose your experience',
    body: 'Compare programmes by length and depth — every stay is all-inclusive from Cusco with expert guiding and full board at the lodge.',
    showStartingPrice: true,
    facts: [
      { label: 'Shortest programme', value: '3 days · 2 nights' },
      { label: 'Group size', value: '2–14 people' },
      { label: 'Availability', value: 'Year-round' },
      { label: 'Departure', value: 'Cusco City' },
    ],
    primaryLabel: 'See our experiences',
    primaryHref: '#experiences',
    enquire: false,
    navCtaLabel: 'Book now',
  },
}

export const ROMERO_LODGE: LodgeDetailData = {
  slug: ROMERO,
  cmsSlug: 'romero-rainforest-lodge',
  lodgeRef: 'fc700c6d-1cf1-4149-b910-191a2ef0369c',
  name: 'Romero Rainforest Lodge',
  galleryTitle: 'Romero · Manu',
  hero: {
    eyebrow: 'MANU NATIONAL PARK · PRIMARY RAINFOREST',
    title: 'Romero Rainforest Lodge',
    body: 'One of the only lodges located deep within the protected zone of Manu National Park. A strategic base for scientific tourism and wildlife observation.',
    imageBase: media(ROMERO, 'hero'),
    imageAlt: 'Primary rainforest around Romero Rainforest Lodge',
  },
  features: [
    { title: '8 rooms', body: 'Twin or double', icon: '/ds/icons/bungalow.svg' },
    { title: 'Max 16', body: 'Guests total', icon: '/ds/icons/people.svg' },
    { title: '~15h', body: 'From Cusco', icon: '/ds/icons/4x4.svg' },
    { title: '350 m.a.s.l.', body: 'Altitude', icon: '/ds/icons/location-feature.svg' },
    { title: 'Primary forest', body: 'Ecosystem', icon: '/ds/icons/ecosystem.svg' },
  ],
  life: {
    eyebrow: 'LIFE AT THE LODGE',
    headline: 'Deep inside Manu National Park',
    body: 'Romero Rainforest Lodge is an exclusive destination situated deep within Manu National Park, a UNESCO-recognised biosphere and one of the most biodiverse places on Earth. Hidden on the banks of the Manu River, the lodge provides a rare opportunity to explore primary rainforest.',
    imageBase: media(ROMERO, 'life'),
    imageAlt: 'Romero Rainforest Lodge on the banks of the Manu River',
  },
  location: {
    eyebrow: 'GETTING HERE',
    headline: 'Into the heart of Manu',
    lede: 'Accessible only by boat. The journey from Cusco combines private road and river transport, taking you deep into Manu National Park.',
    mapBase: media(ROMERO, 'map'),
    mapAlt: 'Regional map showing Cusco and Romero Rainforest Lodge in Manu National Park',
    mapsHref: 'https://maps.app.goo.gl/nw6fKEJYTzA8bGaw5',
    arrivalBase: media(ROMERO, 'access'),
    arrivalAlt: 'Boat arrival at Romero Rainforest Lodge',
    arrivalLead: 'River access.',
    arrivalBody: 'Arrival at the lodge by boat.',
    steps: [
      { title: 'From Cusco', body: 'Approximately 15 hours by road and river.', icon: '/ds/icons/4x4.svg' },
      { title: 'River access', body: 'Arrival at the lodge by boat.', icon: '/ds/icons/location-feature.svg' },
      { title: 'Inside Manu National Park', body: 'Surrounded by primary rainforest.', icon: '/ds/icons/ecosystem.svg' },
    ],
  },
  accommodation: {
    eyebrow: 'WHERE YOU’LL SLEEP',
    headline: 'Accommodation options',
    body: '8 rooms in total, available as twin or double rooms.',
    note: 'The specific room will be assigned during your booking process.',
    cards: [
      {
        imageUrl: v2DesktopSrc(media(ROMERO, 'private-1')),
        imageAlt: 'Private room at Romero Rainforest Lodge',
        imageBase: media(ROMERO, 'private-1'),
        eyebrow: '8 rooms · Up to 2 guests per room',
        title: 'Private Rooms',
        description: 'Private bathroom · Hot water · Single or double beds',
      },
    ],
  },
  facilities: {
    eyebrow: 'FACILITIES',
    headline: 'Common areas & amenities',
    lede: 'Romero Rainforest Lodge is designed to offer a comfortable immersion into the lowland rainforest. Its elevated design ensures constant airflow and sweeping views of the surrounding primary forest.',
    galleryId: 'Common areas & amenities',
    items: [
      {
        title: 'Lodge buildings.',
        body: 'Traditional architecture surrounded by rainforest.',
        imageUrl: v2DesktopSrc(media(ROMERO, 'gallery-1')),
        imageAlt: 'Romero Rainforest Lodge buildings in the rainforest',
        imageBase: media(ROMERO, 'gallery-1'),
      },
      {
        title: 'Lodge grounds.',
        body: 'Open spaces between the lodge buildings.',
        imageUrl: v2DesktopSrc(media(ROMERO, 'gallery-2')),
        imageAlt: 'Open grounds between Romero lodge buildings',
        imageBase: media(ROMERO, 'gallery-2'),
      },
      {
        title: 'Covered terrace.',
        body: 'Shaded spaces overlooking the forest.',
        imageUrl: v2DesktopSrc(media(ROMERO, 'gallery-3')),
        imageAlt: 'Covered terrace overlooking the forest at Romero',
        imageBase: media(ROMERO, 'gallery-3'),
      },
      {
        title: 'Forest setting.',
        body: 'The lodge nestled within Manu National Park.',
        imageUrl: v2DesktopSrc(media(ROMERO, 'gallery-4')),
        imageAlt: 'Romero Rainforest Lodge nestled in Manu National Park',
        imageBase: media(ROMERO, 'gallery-4'),
      },
      {
        title: 'Lounge area.',
        body: 'A space to relax between excursions.',
        imageUrl: v2DesktopSrc(media(ROMERO, 'gallery-5')),
        imageAlt: 'Lounge area at Romero Rainforest Lodge',
        imageBase: media(ROMERO, 'gallery-5'),
      },
      {
        title: 'Dining area.',
        body: 'Meals surrounded by nature.',
        imageUrl: v2DesktopSrc(media(ROMERO, 'gallery-6')),
        imageAlt: 'Dining area at Romero Rainforest Lodge',
        imageBase: media(ROMERO, 'gallery-6'),
      },
      {
        title: 'Lodge walkways.',
        body: 'Pathways connecting the lodge spaces.',
        imageUrl: v2DesktopSrc(media(ROMERO, 'gallery-7')),
        imageAlt: 'Walkways connecting spaces at Romero Rainforest Lodge',
        imageBase: media(ROMERO, 'gallery-7'),
      },
    ],
  },
  galleries: [
    {
      id: 'Private Rooms',
      title: 'Romero · Manu',
      photos: [
        photo(ROMERO, 'private-1', 'Private room at Romero Rainforest Lodge', 'Private Rooms · Room'),
        photo(ROMERO, 'private-2', 'Private room interior at Romero Rainforest Lodge', 'Private Rooms · Interior'),
        photo(ROMERO, 'private-3', 'Private room beds at Romero Rainforest Lodge', 'Private Rooms · Beds'),
        photo(ROMERO, 'private-4', 'Private room details at Romero Rainforest Lodge', 'Private Rooms · Details'),
      ],
    },
    {
      id: 'Common areas & amenities',
      title: 'Romero · Manu',
      photos: [
        photo(ROMERO, 'gallery-1', 'Lodge buildings surrounded by rainforest', 'Common areas · Lodge buildings'),
        photo(ROMERO, 'gallery-2', 'Open spaces between the lodge buildings', 'Common areas · Grounds'),
        photo(ROMERO, 'gallery-3', 'Covered terrace overlooking the forest', 'Common areas · Terrace'),
        photo(ROMERO, 'gallery-4', 'The lodge nestled within Manu National Park', 'Common areas · Forest setting'),
        photo(ROMERO, 'gallery-5', 'Lounge area at the lodge', 'Common areas · Lounge'),
        photo(ROMERO, 'gallery-6', 'Dining area surrounded by nature', 'Common areas · Dining'),
        photo(ROMERO, 'gallery-7', 'Pathways connecting the lodge spaces', 'Common areas · Walkways'),
      ],
    },
  ],
  science: {
    eyebrow: 'ROMERO LODGE',
    headline: 'A bridge between worlds',
    lede: 'Romero Rainforest Lodge serves as a primary forest base for research inside Manu National Park, providing a unique platform for monitoring untouched ecosystems and comparing them with regenerating areas to better understand Amazonian biodiversity.',
    metrics: [
      { value: 'Pristine', title: 'Primary forest environment' },
      { value: 'UNESCO', title: 'World Heritage Site location' },
      { value: 'Non-Profit', title: 'Supporting park conservation' },
    ],
    methods: [
      {
        title: 'Biodiversity Monitoring',
        body: 'Utilising the primary forest as a baseline for one of the world’s most comprehensive long-term data sets.',
        iconSrc: '/ds/icons/camera.svg',
      },
      {
        title: 'Giant River Otter Learning',
        body: 'Guests can learn about the behaviour and conservation status of these “wolves of the river”.',
        iconSrc: '/ds/icons/binoculars.svg',
      },
    ],
    note: 'Every booking at the Romero Rainforest Lodge directly funds ongoing conservation and community projects managed by the Crees Foundation.',
    showCard: false,
  },
  banner: {
    title: 'Design your own journey.',
    description:
      'Any duration, any group size. Create a personalised journey to Romero Rainforest Lodge around your interests, pace and travel dates.',
  },
  inclusions: [
    { title: 'Full board meals', body: 'Breakfast, lunch & dinner. Fresh local ingredients.', icon: '/ds/icons/dining.svg' },
    { title: 'Rubber boots & rain gear', body: 'Full kit provided at the lodge.', icon: '/ds/icons/hiker.svg' },
    { title: 'Private bathrooms', body: 'Each room has a private bathroom with a shower.', icon: '/ds/icons/bungalow.svg' },
    { title: 'Expert naturalist guide', body: 'Certified bilingual naturalist guide.', icon: '/ds/icons/binoculars.svg' },
    { title: 'Oxbow Lake expeditions', body: 'Boat access to Cocha Salvador and Cocha Otorongo.', icon: '/ds/icons/ecosystem.svg' },
    { title: 'Primary forest trails', body: 'Surrounding the lodge.', icon: '/ds/icons/leaf.svg' },
    { title: 'River & terrestrial transport', body: 'Pick-up and return from Cusco.', icon: '/ds/icons/4x4.svg' },
    { title: 'Satellite WiFi', body: 'Throughout the lodge.', icon: '/ds/icons/information.svg' },
    { title: 'Filtered drinking water', body: 'Available throughout the day.', icon: '/ds/icons/information.svg' },
  ],
  showReviews: false,
  faq: {
    eyebrow: 'COMMON QUESTIONS',
    headline: 'About Romero Rainforest Lodge',
    lede: 'Everything you need to know before arriving.',
    items: [
      {
        question: 'Is there electricity?',
        answer:
          'Yes, there is electricity with 220V outlets in the common area. Evening lighting throughout the lodge and common areas.',
      },
      {
        question: 'Can I visit the lodge without booking an experience?',
        answer:
          'No, the lodge is only accessible through one of our programs. This is to protect the reserve and ensure every guest has a guide.',
      },
      {
        question: 'What is the fitness level required?',
        answer:
          'Moderate. Daily trails vary, some are gentle, others more demanding. A reasonable level of fitness is expected.',
      },
      {
        question: 'Is the lodge suitable for families with children?',
        answer:
          'Yes, from age 8. The guides are experienced with young guests and adapt the pace accordingly.',
      },
      {
        question: 'What should I pack for the lodge?',
        answer:
          'Rubber boots and rain gear are provided. Bring: quick-dry trousers, warm jacket, mid-layer fleece, waterproof jacket, insect repellent (DEET), sunscreen, binoculars, headlamp, and camera. All details are provided per experience booked.',
      },
    ],
  },
  booking: {
    imageBase: media(ROMERO, 'stay'),
    imageAlt: 'Stay at Romero Rainforest Lodge in Manu National Park',
    eyebrow: 'READY TO STAY HERE?',
    headline: 'Plan your journey',
    body: 'Discover Manu National Park with a personalised, all-inclusive journey from Cusco with expert guiding and full board at Romero Rainforest Lodge.',
    showStartingPrice: false,
    facts: [
      { label: 'Booking', value: 'Enquire' },
      { label: 'Departure', value: 'Cusco City' },
      { label: 'Lodge capacity', value: '16 guests' },
      { label: 'Availability', value: 'Year-round' },
    ],
    primaryLabel: 'Enquire',
    enquire: true,
    navCtaLabel: 'Enquire',
  },
}

export const MBL_LODGE: LodgeDetailData = {
  slug: MBL,
  cmsSlug: 'manu-bio-lodge',
  lodgeRef: 'a8a92803-79b7-4e41-acf3-9abfac018efe',
  name: 'Manu Bio-Lodge',
  galleryTitle: 'Manu Bio-Lodge · Kosñipata',
  hero: {
    eyebrow: 'MANU ROAD · RESEARCH STATION · CONSERVATION NGO',
    title: 'Manu Bio-Lodge',
    body: 'A gateway to the Amazon, with over 50 km of trails to explore the remarkable biodiversity of the Kosñipata Valley.',
    imageBase: media(MBL, 'hero'),
    imageAlt: 'Manu Bio-Lodge in the Kosñipata Valley',
  },
  features: [
    { title: '6 cabins', body: 'Single & double', icon: '/ds/icons/bungalow.svg' },
    { title: '~6h', body: 'From Cusco', icon: '/ds/icons/4x4.svg' },
    { title: '520 m.a.s.l.', body: 'Altitude', icon: '/ds/icons/location-feature.svg' },
    { title: '50 km of trails', body: 'Amazon rainforest', icon: '/ds/icons/hiker.svg' },
    { title: 'Farm-to-table', body: 'Produce grown on-site', icon: '/ds/icons/dining.svg' },
  ],
  life: {
    eyebrow: 'LIFE AT THE LODGE',
    headline: 'Where the Andes meet the Amazon',
    body: 'Manu Bio-Lodge lies within 3,065 hectares of protected tropical forest in the Kosñipata Valley. Managed by Conservación Amazónica (ACCA), the lodge brings together nature travel, biodiversity research and sustainable agriculture. Every stay supports the conservation of forests at the foothills of the Eastern Andes.',
    imageBase: media(MBL, 'life'),
    imageAlt: 'Protected forest around Manu Bio-Lodge in the Kosñipata Valley',
  },
  location: {
    eyebrow: 'GETTING HERE',
    headline: 'From the Andes to the Amazon',
    lede: 'A scenic six-hour drive from Cusco takes you through the Mapacho Valley and the cloud forests of Manu to the lodge. Private transfers are included in our experiences.',
    mapBase: media(MBL, 'map'),
    mapAlt: 'Regional map showing Cusco and Manu Bio-Lodge',
    mapsHref: 'https://maps.app.goo.gl/1xGoEeMBwU4QKR8KA',
    arrivalBase: media(MBL, 'access'),
    arrivalAlt: 'Forest trails around Manu Bio-Lodge',
    arrivalLead: 'Exploring the forest.',
    arrivalBody: 'Discover the landscape through an extensive network of forest trails.',
    steps: [
      { title: 'Approximately 6 hours from Cusco', body: 'Scenic road journey through the Andes.', icon: '/ds/icons/4x4.svg' },
      { title: 'Private transfer', body: 'Direct road access to the lodge.', icon: '/ds/icons/location-feature.svg' },
    ],
  },
  accommodation: {
    eyebrow: 'WHERE YOU’LL SLEEP',
    headline: 'Accommodation options',
    body: '6 private cabins, available with single or double beds.',
    note: 'The specific room will be assigned during your booking process.',
    cards: [
      {
        imageUrl: v2DesktopSrc(media(MBL, 'cabin-3')),
        imageAlt: 'Private cabin at Manu Bio-Lodge',
        imageBase: media(MBL, 'cabin-3'),
        eyebrow: '6 cabins',
        title: 'Private Cabins',
        description: 'Private bathroom · Hot water · Single or double beds',
      },
    ],
  },
  facilities: {
    eyebrow: 'FACILITIES',
    headline: 'Common areas & amenities',
    lede: 'Situated at the meeting point of the Andes and the Amazon, the common areas are designed for birdwatching and observing the transition from the cloud forest to the lowland rainforest.',
    galleryId: 'Common areas & amenities',
    items: [
      {
        title: 'The reserve from above.',
        body: 'An aerial view of the forest and lake.',
        imageUrl: v2DesktopSrc(media(MBL, 'gallery-1')),
        imageAlt: 'Aerial view of the Manu Bio-Lodge forest and lake',
        imageBase: media(MBL, 'gallery-1'),
      },
      {
        title: 'Lodge grounds.',
        body: 'Open spaces surrounded by nature.',
        imageUrl: v2DesktopSrc(media(MBL, 'gallery-2')),
        imageAlt: 'Open grounds at Manu Bio-Lodge',
        imageBase: media(MBL, 'gallery-2'),
      },
      {
        title: 'Lakeside views.',
        body: 'A quiet place to enjoy the landscape.',
        imageUrl: v2DesktopSrc(media(MBL, 'gallery-3')),
        imageAlt: 'Lakeside views at Manu Bio-Lodge',
        imageBase: media(MBL, 'gallery-3'),
      },
      {
        title: 'Forest surroundings.',
        body: 'Buildings nestled into the rainforest.',
        imageUrl: v2DesktopSrc(media(MBL, 'gallery-4')),
        imageAlt: 'Manu Bio-Lodge buildings nestled into the rainforest',
        imageBase: media(MBL, 'gallery-4'),
      },
      {
        title: 'Organic garden.',
        body: 'Produce grown on-site.',
        imageUrl: v2DesktopSrc(media(MBL, 'gallery-5')),
        imageAlt: 'Organic garden at Manu Bio-Lodge',
        imageBase: media(MBL, 'gallery-5'),
      },
      {
        title: 'Historic aircraft.',
        body: "A piece of the area's history.",
        imageUrl: v2DesktopSrc(media(MBL, 'gallery-6')),
        imageAlt: 'Historic aircraft near Manu Bio-Lodge',
        imageBase: media(MBL, 'gallery-6'),
      },
      {
        title: 'Shared meals.',
        body: 'Freshly prepared food at the lodge.',
        imageUrl: v2DesktopSrc(media(MBL, 'gallery-7')),
        imageAlt: 'Shared meals at Manu Bio-Lodge',
        imageBase: media(MBL, 'gallery-7'),
      },
      {
        title: 'The bar.',
        body: 'A welcoming space to unwind.',
        imageUrl: v2DesktopSrc(media(MBL, 'gallery-8')),
        imageAlt: 'The bar at Manu Bio-Lodge',
        imageBase: media(MBL, 'gallery-8'),
      },
      {
        title: 'Lounge & library.',
        body: 'Relax and explore the nature library.',
        imageUrl: v2DesktopSrc(media(MBL, 'gallery-9')),
        imageAlt: 'Lounge and nature library at Manu Bio-Lodge',
        imageBase: media(MBL, 'gallery-9'),
      },
      {
        title: 'Dining area.',
        body: 'Shared meals with views of the forest.',
        imageUrl: v2DesktopSrc(media(MBL, 'gallery-10')),
        imageAlt: 'Dining area at Manu Bio-Lodge',
        imageBase: media(MBL, 'gallery-10'),
      },
      {
        title: 'Tropical gardens.',
        body: 'Nature surrounding the lodge.',
        imageUrl: v2DesktopSrc(media(MBL, 'gallery-11')),
        imageAlt: 'Tropical gardens surrounding Manu Bio-Lodge',
        imageBase: media(MBL, 'gallery-11'),
      },
      {
        title: 'Farm-to-table dining.',
        body: 'Meals prepared with local ingredients.',
        imageUrl: v2DesktopSrc(media(MBL, 'gallery-12')),
        imageAlt: 'Farm-to-table dining at Manu Bio-Lodge',
        imageBase: media(MBL, 'gallery-12'),
      },
    ],
  },
  galleries: [
    {
      id: 'Private Cabins',
      title: 'Manu Bio-Lodge · Kosñipata',
      photos: [
        photo(MBL, 'cabin-1', 'Private cabin at Manu Bio-Lodge', 'Private Cabins · Cabin'),
        photo(MBL, 'cabin-2', 'Private cabin interior at Manu Bio-Lodge', 'Private Cabins · Interior'),
        photo(MBL, 'cabin-3', 'Private cabin beds at Manu Bio-Lodge', 'Private Cabins · Beds'),
        photo(MBL, 'cabin-4', 'Private cabin bathroom at Manu Bio-Lodge', 'Private Cabins · Bathroom'),
        photo(MBL, 'cabin-5', 'Private cabin details at Manu Bio-Lodge', 'Private Cabins · Details'),
      ],
    },
    {
      id: 'Common areas & amenities',
      title: 'Manu Bio-Lodge · Kosñipata',
      photos: [
        photo(MBL, 'gallery-1', 'Aerial view of the forest and lake', 'Common areas · Reserve from above'),
        photo(MBL, 'gallery-2', 'Open spaces surrounded by nature', 'Common areas · Lodge grounds'),
        photo(MBL, 'gallery-3', 'Lakeside views at the lodge', 'Common areas · Lakeside'),
        photo(MBL, 'gallery-4', 'Buildings nestled into the rainforest', 'Common areas · Forest surroundings'),
        photo(MBL, 'gallery-5', 'Organic garden at the lodge', 'Common areas · Organic garden'),
        photo(MBL, 'gallery-6', 'Historic aircraft near the lodge', 'Common areas · Historic aircraft'),
        photo(MBL, 'gallery-7', 'Shared meals at the lodge', 'Common areas · Shared meals'),
        photo(MBL, 'gallery-8', 'The bar at the lodge', 'Common areas · Bar'),
        photo(MBL, 'gallery-9', 'Lounge and nature library', 'Common areas · Lounge and library'),
        photo(MBL, 'gallery-10', 'Dining area with forest views', 'Common areas · Dining'),
        photo(MBL, 'gallery-11', 'Tropical gardens surrounding the lodge', 'Common areas · Tropical gardens'),
        photo(MBL, 'gallery-12', 'Farm-to-table dining at the lodge', 'Common areas · Farm-to-table'),
      ],
    },
  ],
  science: {
    eyebrow: 'MANU BIOLOGICAL STATION',
    headline: 'Science is part of the stay',
    lede: 'The Manu Biological Station operates adjacent to the lodge. Guests can learn about active research projects, meet resident biologists and understand the conservation work that their stay supports. The station is a hub for understanding the transition between the Andes and the Amazon.',
    metrics: [
      { value: '460+', title: 'Recorded bird species' },
      { value: '3,065 ha', title: 'Protected forest' },
      { value: 'ACCA', title: 'Non-profit managed' },
    ],
    methods: [
      {
        title: 'Sustainable agroforestry',
        body: 'Active trials in regenerative agriculture, including cacao, citrus and biochar soil restoration. Guests can visit the working farm.',
        iconSrc: '/ds/icons/leaf.svg',
      },
      {
        title: 'Aquaculture & fish farming',
        body: 'Artificial ponds used for breeding paco fish to provide sustainable protein sources for local communities.',
        iconSrc: '/ds/icons/science.svg',
      },
      {
        title: 'Biodiversity monitoring',
        body: 'Ongoing documentation of over 2,000 butterfly species and monitoring of rare wildlife in the premontane forest.',
        iconSrc: '/ds/icons/camera.svg',
      },
    ],
    note: 'Every booking at Manu Bio-Lodge directly funds ongoing conservation operations at the Manu Biological Station.',
    showCard: false,
  },
  banner: {
    title: 'Design your own journey.',
    description: 'Create a personalised stay at Manu Bio-Lodge around your interests, pace and travel dates.',
  },
  inclusions: [
    { title: 'Full board meals', body: 'Breakfast, lunch & dinner.', icon: '/ds/icons/dining.svg' },
    { title: 'Rubber boots', body: 'Provided at the lodge.', icon: '/ds/icons/hiker.svg' },
    { title: 'Hot shower', body: 'Solar-heated water and 220V outlets.', icon: '/ds/icons/information.svg' },
    { title: 'Expert naturalist guide', body: 'Guided by specialists familiar with the Kosñipata Valley.', icon: '/ds/icons/binoculars.svg' },
    { title: 'Biological station access', body: 'Access to the Villa Carmen research facilities.', icon: '/ds/icons/science.svg' },
    { title: 'Nature library', body: 'Field guides, species books and maps.', icon: '/ds/icons/book.svg' },
    { title: 'Private transport', body: 'Pick-up and return from Cusco.', icon: '/ds/icons/4x4.svg' },
    { title: 'Satellite WiFi', body: 'Limited to the common area.', icon: '/ds/icons/information.svg' },
    { title: 'Filtered drinking water', body: 'Available throughout the day.', icon: '/ds/icons/information.svg' },
  ],
  showReviews: false,
  faq: {
    eyebrow: 'COMMON QUESTIONS',
    headline: 'About Manu Bio-Lodge',
    lede: 'Everything you need to know before arriving.',
    items: [
      {
        question: 'Is there electricity?',
        answer:
          'Yes, electricity with 220V outlets in each room for phone and camera charging. Evening lighting throughout the lodge and common areas.',
      },
      {
        question: 'What is the fitness level required?',
        answer:
          'Moderate. Daily trails vary, some are gentle, others more demanding. A reasonable level of fitness is expected.',
      },
      {
        question: 'Is the lodge suitable for families with children?',
        answer:
          'Yes, from age 8. The guides are experienced with young guests and adapt the pace accordingly.',
      },
      {
        question: 'What should I pack for the lodge?',
        answer:
          'Rubber boots and rain gear are provided. Bring: quick-dry trousers, waterproof jacket, insect repellent (DEET), sunscreen, binoculars, headlamp, and camera. All details are provided per experience booked.',
      },
    ],
  },
  booking: {
    imageBase: media(MBL, 'stay'),
    imageAlt: 'Stay at Manu Bio-Lodge in the Kosñipata Valley',
    eyebrow: 'READY TO STAY HERE?',
    headline: 'Choose your experience',
    body: 'Compare programmes by length and depth — every stay is all-inclusive from Cusco with expert guiding and full board at Manu Bio-Lodge.',
    showStartingPrice: true,
    facts: [
      { label: 'Shortest programme', value: '3 days · 2 nights' },
      { label: 'Departure', value: 'Cusco City' },
      { label: 'Availability', value: 'Year-round' },
    ],
    primaryLabel: 'See our experiences',
    primaryHref: '#experiences',
    enquire: false,
    navCtaLabel: 'Book now',
  },
}

export const MLC_LODGE: LodgeDetailData = {
  slug: MLC,
  cmsSlug: 'manu-learning-centre',
  lodgeRef: 'ed4f3d20-bb95-4774-bc3b-e552b82cfc33',
  name: 'Manu Learning Centre',
  galleryTitle: 'Manu Learning Centre · Manu',
  hero: {
    eyebrow: 'MANU ROAD · RESEARCH STATION · CONSERVATION NGO',
    title: 'Manu Learning Centre',
    body: 'A remote research and education eco-lodge located in the buffer zone of the Manu Biosphere Reserve, in the Peruvian Amazon.',
    imageBase: media(MLC, 'hero'),
    imageAlt: 'Manu Learning Centre in the Manu Biosphere Reserve',
  },
  features: [
    { title: '12 rooms', body: 'Private or shared', icon: '/ds/icons/bungalow.svg' },
    { title: 'Max 36', body: 'Guests total', icon: '/ds/icons/people.svg' },
    { title: '~7h', body: 'From Cusco', icon: '/ds/icons/4x4.svg' },
    { title: '500 m.a.s.l.', body: 'Altitude', icon: '/ds/icons/location-feature.svg' },
    { title: 'Amazon rainforest', body: 'Ecosystem', icon: '/ds/icons/ecosystem.svg' },
    { title: 'Crees Foundation', body: 'Non-profit', icon: '/ds/icons/leaf.svg' },
  ],
  life: {
    eyebrow: 'LIFE AT THE LODGE',
    headline: 'Where the rainforest has returned.',
    body: 'The Manu Learning Centre is a biological research station and eco-lodge nestled within the Mascoitania Reserve, a 643-hectare private conservation area. As a hub for forest regeneration and biodiversity monitoring, the lodge offers a rare opportunity to live alongside researchers and conservationists. Your stay directly supports the long-term scientific and conservation projects of the Crees Foundation.',
    imageBase: media(MLC, 'life'),
    imageAlt: 'Regenerating rainforest around the Manu Learning Centre',
  },
  location: {
    eyebrow: 'GETTING HERE',
    headline: 'A journey into the Amazon',
    lede: 'Accessible first by road and then by boat along the Alto Madre de Dios River. Private transport from Cusco is included in our programmes.',
    mapBase: media(MLC, 'map'),
    mapAlt: 'Regional map showing Cusco and the Manu Learning Centre',
    mapsHref: 'https://maps.app.goo.gl/f3brsi4gqDEyN7ds7',
    arrivalBase: media(MLC, 'access'),
    arrivalAlt: 'Boat arrival at the Manu Learning Centre',
    arrivalLead: 'A different kind of arrival.',
    arrivalBody: 'Travel by boat into the rainforest.',
    steps: [
      { title: 'Approximately 7 hours from Cusco', body: 'Journey by road and river.', icon: '/ds/icons/4x4.svg' },
      { title: 'River access', body: 'Boat transfer to the Manu Learning Centre.', icon: '/ds/icons/location-feature.svg' },
    ],
  },
  accommodation: {
    eyebrow: 'WHERE YOU’LL SLEEP',
    headline: 'Accommodation options',
    body: '12 rooms in total, available as private or shared accommodation.',
    note: 'The specific room will be assigned during your booking process.',
    cards: [
      {
        imageUrl: v2DesktopSrc(media(MLC, 'private-2')),
        imageAlt: 'Private room at the Manu Learning Centre',
        imageBase: media(MLC, 'private-2'),
        eyebrow: 'Up to 2 guests',
        title: 'Private Room',
        description: 'Private bathroom · Hot shower',
      },
      {
        imageUrl: v2DesktopSrc(media(MLC, 'shared-1')),
        imageAlt: 'Shared room at the Manu Learning Centre',
        imageBase: media(MLC, 'shared-1'),
        eyebrow: 'Up to 3 guests',
        title: 'Shared Room',
        description: 'Private bathroom for the room · Hot shower · Experiential Learning programmes',
      },
    ],
  },
  facilities: {
    eyebrow: 'FACILITIES',
    headline: 'Common areas & amenities',
    lede: 'Designed as a functional field station, the lodge offers a comfortable, open-air experience that connects you directly to the sights and sounds of the Amazon.',
    galleryId: 'Common areas & amenities',
    items: [
      {
        title: 'The reserve from above.',
        body: 'An aerial view of the rainforest.',
        imageUrl: v2DesktopSrc(media(MLC, 'gallery-1')),
        imageAlt: 'Aerial view of the Manu Learning Centre rainforest',
        imageBase: media(MLC, 'gallery-1'),
      },
      {
        title: 'Lodge at night.',
        body: 'Evening at the Manu Learning Centre.',
        imageUrl: v2DesktopSrc(media(MLC, 'gallery-2')),
        imageAlt: 'Manu Learning Centre at night',
        imageBase: media(MLC, 'gallery-2'),
      },
      {
        title: 'Common area.',
        body: 'Shared spaces to relax and meet other guests.',
        imageUrl: v2DesktopSrc(media(MLC, 'gallery-3')),
        imageAlt: 'Common area at the Manu Learning Centre',
        imageBase: media(MLC, 'gallery-3'),
      },
      {
        title: 'Welcome to MLC.',
        body: 'The entrance to the research station.',
        imageUrl: v2DesktopSrc(media(MLC, 'gallery-4')),
        imageAlt: 'Entrance to the Manu Learning Centre',
        imageBase: media(MLC, 'gallery-4'),
      },
      {
        title: 'Lodge buildings.',
        body: 'Accommodation surrounded by tropical vegetation.',
        imageUrl: v2DesktopSrc(media(MLC, 'gallery-5')),
        imageAlt: 'Manu Learning Centre buildings among tropical vegetation',
        imageBase: media(MLC, 'gallery-5'),
      },
      {
        title: 'Forest grounds.',
        body: 'Paths through the reserve.',
        imageUrl: v2DesktopSrc(media(MLC, 'gallery-6')),
        imageAlt: 'Paths through the Manu Learning Centre reserve',
        imageBase: media(MLC, 'gallery-6'),
      },
      {
        title: 'Open-air terrace.',
        body: 'Views of the surrounding rainforest.',
        imageUrl: v2DesktopSrc(media(MLC, 'gallery-7')),
        imageAlt: 'Open-air terrace overlooking the rainforest',
        imageBase: media(MLC, 'gallery-7'),
      },
      {
        title: 'Dining area.',
        body: 'Shared meals at the lodge.',
        imageUrl: v2DesktopSrc(media(MLC, 'gallery-8')),
        imageAlt: 'Dining area at the Manu Learning Centre',
        imageBase: media(MLC, 'gallery-8'),
      },
      {
        title: 'Relaxation spaces.',
        body: 'Quiet moments surrounded by nature.',
        imageUrl: v2DesktopSrc(media(MLC, 'gallery-9')),
        imageAlt: 'Relaxation spaces at the Manu Learning Centre',
        imageBase: media(MLC, 'gallery-9'),
      },
      {
        title: 'Study spaces.',
        body: 'Areas for learning and research.',
        imageUrl: v2DesktopSrc(media(MLC, 'gallery-10')),
        imageAlt: 'Study spaces at the Manu Learning Centre',
        imageBase: media(MLC, 'gallery-10'),
      },
    ],
  },
  galleries: [
    {
      id: 'Private Room',
      title: 'Manu Learning Centre · Manu',
      photos: [
        photo(MLC, 'private-1', 'Private room at the Manu Learning Centre', 'Private Room · Room'),
        photo(MLC, 'private-2', 'Private room interior at the Manu Learning Centre', 'Private Room · Interior'),
        photo(MLC, 'gallery-2-1', 'Private room details at the Manu Learning Centre', 'Private Room · Details'),
      ],
    },
    {
      id: 'Shared Room',
      title: 'Manu Learning Centre · Manu',
      photos: [photo(MLC, 'shared-1', 'Shared room at the Manu Learning Centre', 'Shared Room · Room')],
    },
    {
      id: 'Common areas & amenities',
      title: 'Manu Learning Centre · Manu',
      photos: [
        photo(MLC, 'gallery-1', 'Aerial view of the rainforest', 'Common areas · Reserve from above'),
        photo(MLC, 'gallery-2', 'Evening at the Manu Learning Centre', 'Common areas · Lodge at night'),
        photo(MLC, 'gallery-3', 'Shared spaces to relax and meet other guests', 'Common areas · Common area'),
        photo(MLC, 'gallery-4', 'The entrance to the research station', 'Common areas · Welcome to MLC'),
        photo(MLC, 'gallery-5', 'Accommodation surrounded by tropical vegetation', 'Common areas · Lodge buildings'),
        photo(MLC, 'gallery-6', 'Paths through the reserve', 'Common areas · Forest grounds'),
        photo(MLC, 'gallery-7', 'Views of the surrounding rainforest', 'Common areas · Open-air terrace'),
        photo(MLC, 'gallery-8', 'Shared meals at the lodge', 'Common areas · Dining'),
        photo(MLC, 'gallery-9', 'Quiet moments surrounded by nature', 'Common areas · Relaxation spaces'),
        photo(MLC, 'gallery-10', 'Areas for learning and research', 'Common areas · Study spaces'),
      ],
    },
  ],
  science: {
    eyebrow: 'CREES FOUNDATION RESEARCH',
    headline: 'Science is part of the stay',
    lede: 'The Crees Foundation operates its primary research hub directly on-site at the Manu Learning Centre. Guests can learn from resident scientists and discover the long-term research that their stay supports.',
    metrics: [
      { value: '15+', title: 'Years of continuous monitoring' },
      { value: '643 ha', title: 'Protected and regenerating forest' },
      { value: 'Crees', title: 'Non-profit foundation' },
    ],
    methods: [
      {
        title: 'Wildlife monitoring & tracking',
        body: 'Systematic tracking of macaws, butterflies and large mammals to measure forest health and biodiversity recovery.',
        iconSrc: '/ds/icons/camera.svg',
      },
      {
        title: 'Herpetology',
        body: 'Evening surveys for amphibians and reptiles, key indicators of environmental change.',
        iconSrc: '/ds/icons/science.svg',
      },
      {
        title: 'Butterfly biodiversity surveys',
        body: 'Long-term monitoring of butterfly communities in regenerating Amazonian forest.',
        iconSrc: '/ds/icons/binoculars.svg',
      },
    ],
    note: 'Every booking at the Manu Learning Centre directly funds ongoing conservation and community projects managed by the Crees Foundation.',
    showCard: false,
  },
  banner: {
    title: 'Design your own journey.',
    description:
      'Create a personalised conservation and learning experience at the Manu Learning Centre around your interests and travel dates.',
  },
  inclusions: [
    { title: 'Full board meals', body: 'Breakfast, lunch & dinner. Fresh local ingredients.', icon: '/ds/icons/dining.svg' },
    { title: 'Rubber boots', body: 'Provided at the lodge.', icon: '/ds/icons/hiker.svg' },
    { title: 'Hot shower', body: 'Solar-heated water.', icon: '/ds/icons/information.svg' },
    { title: 'Expert naturalist guide', body: 'Certified bilingual naturalist guides.', icon: '/ds/icons/binoculars.svg' },
    { title: 'Science project engagement', body: "Learn about Crees Foundation's biodiversity monitoring.", icon: '/ds/icons/science.svg' },
    { title: 'Nature library', body: 'Field guides, species books and maps.', icon: '/ds/icons/book.svg' },
    { title: 'Private road & river transport', body: 'Pick-up and return from Cusco.', icon: '/ds/icons/4x4.svg' },
    { title: 'WiFi', body: 'Available during designated hours, subject to weather conditions.', icon: '/ds/icons/information.svg' },
    { title: 'Filtered drinking water', body: 'Available throughout the day.', icon: '/ds/icons/information.svg' },
  ],
  showReviews: false,
  faq: {
    eyebrow: 'COMMON QUESTIONS',
    headline: 'About Manu Learning Centre',
    lede: 'Everything you need to know before arriving.',
    items: [
      {
        question: 'Is there electricity and hot water?',
        answer:
          'Yes. Electricity is available during designated evening hours, with 220V outlets for charging devices. Showers are heated by solar energy.',
      },
      {
        question: 'Can I visit the lodge without booking an experience?',
        answer:
          'No, the lodge is accessible through one of our programmes. This is to protect the reserve and ensure every guest has a guide.',
      },
      {
        question: 'What is the fitness level required?',
        answer:
          'Moderate. Daily trails vary, some are gentle, others more demanding. A reasonable level of fitness is expected.',
      },
      {
        question: 'Is the lodge suitable for families with children?',
        answer:
          'Yes, from age 8. The guides are experienced with young guests and adapt the pace accordingly. Individual learning programmes may have different age requirements.',
      },
      {
        question: 'What should I pack for the lodge?',
        answer:
          'Rubber boots and rain gear are provided. Bring quick-dry trousers, a warm jacket, mid-layer fleece, waterproof jacket, insect repellent (DEET), sunscreen, binoculars, headlamp and camera. Further details are provided for each programme booked.',
      },
    ],
  },
  booking: {
    imageBase: media(MLC, 'stay'),
    imageAlt: 'Stay at the Manu Learning Centre in the Amazon',
    eyebrow: 'READY TO STAY HERE?',
    headline: 'Choose your programme',
    body: 'Explore conservation and experiential learning programmes at the Manu Learning Centre, with accommodation, full board and transport from Cusco.',
    showStartingPrice: true,
    facts: [
      { label: 'Shortest programme', value: '2 weeks' },
      { label: 'Departure', value: 'Cusco City' },
      { label: 'Availability', value: 'See programme dates' },
    ],
    primaryLabel: 'See our experiences',
    primaryHref: '#experiences',
    enquire: false,
    navCtaLabel: 'Book now',
  },
}

export const WAYQECHA_LODGE: LodgeDetailData = {
  slug: WAYQECHA,
  cmsSlug: 'wayqecha-lodge',
  lodgeRef: 'lodgeSoqtapata',
  name: 'Wayqecha Lodge',
  galleryTitle: 'Wayqecha Lodge · Manu',
  hero: {
    eyebrow: 'MANU ROAD · RESEARCH STATION · CONSERVATION NGO',
    title: 'Wayqecha Lodge',
    body: 'A cloud forest research station at the gateway to Manu National Park, where the Andes descend towards the Amazon.',
    imageBase: media(WAYQECHA, 'hero'),
    imageAlt: 'Wayqecha Lodge in the Manu cloud forest',
  },
  features: [
    { title: '6 cabins', body: 'Private balconies', icon: '/ds/icons/bungalow.svg' },
    { title: '~3.5h', body: 'From Cusco', icon: '/ds/icons/4x4.svg' },
    { title: '2,900 m.a.s.l.', body: 'Altitude', icon: '/ds/icons/location-feature.svg' },
    { title: 'Cloud forest', body: 'Ecosystem', icon: '/ds/icons/ecosystem.svg' },
    { title: 'ACCA', body: 'Conservation NGO', icon: '/ds/icons/leaf.svg' },
  ],
  life: {
    eyebrow: 'LIFE AT THE LODGE',
    headline: 'The gateway to the Manu clouds',
    body: 'Wayqecha is a cloud forest research hub protecting 580 hectares of montane forest where the Andes descend towards the Amazon basin. Managed by Conservación Amazónica (ACCA), the lodge serves as a vital buffer for Manu National Park. Every stay supports scientific research and the protection of endemic species within this remarkable biodiversity corridor.',
    imageBase: media(WAYQECHA, 'life'),
    imageAlt: 'Cloud forest around Wayqecha Lodge',
  },
  location: {
    eyebrow: 'GETTING HERE',
    headline: 'Into the cloud forest',
    lede: 'A scenic three-and-a-half-hour drive from Cusco takes you through the Mapacho Valley to the gateway of Manu National Park. Private road transport is included in our experiences.',
    mapBase: media(WAYQECHA, 'map'),
    mapAlt: 'Regional map showing Cusco and Wayqecha Lodge',
    mapsHref: 'https://maps.app.goo.gl/yRTHvPqwFefXfZuX9',
    arrivalBase: media(WAYQECHA, 'access'),
    arrivalAlt: 'Mountain landscape at the gateway to Manu',
    arrivalLead: 'Above the clouds.',
    arrivalBody: 'A mountain landscape at the gateway to Manu.',
    steps: [
      { title: 'Approximately 3.5 hours from Cusco', body: 'Scenic journey through the Andes.', icon: '/ds/icons/4x4.svg' },
      { title: 'Private transfer', body: 'Direct road access to the lodge.', icon: '/ds/icons/location-feature.svg' },
    ],
  },
  accommodation: {
    eyebrow: 'WHERE YOU’LL SLEEP',
    headline: 'Accommodation options',
    body: '6 private cabins overlooking the cloud forest.',
    note: 'The specific room will be assigned during your booking process.',
    cards: [
      {
        imageUrl: v2DesktopSrc(media(WAYQECHA, 'cabin-2')),
        imageAlt: 'Private cabin at Wayqecha Lodge',
        imageBase: media(WAYQECHA, 'cabin-2'),
        eyebrow: '6 cabins',
        title: 'Private Cabins',
        description: 'Private bathroom · Hot water · Private balcony',
      },
    ],
  },
  facilities: {
    eyebrow: 'FACILITIES',
    headline: 'Common areas & amenities',
    lede: 'Enjoy shared spaces surrounded by cloud forest, with access to forest trails and a suspended canopy walkway offering a different perspective on this remarkable ecosystem.',
    galleryId: 'Common areas & amenities',
    items: [
      {
        title: 'Lodge buildings.',
        body: 'Architecture surrounded by cloud forest.',
        imageUrl: v2DesktopSrc(media(WAYQECHA, 'gallery-1')),
        imageAlt: 'Wayqecha Lodge buildings surrounded by cloud forest',
        imageBase: media(WAYQECHA, 'gallery-1'),
      },
      {
        title: 'Main lodge.',
        body: 'Shared spaces overlooking the mountains.',
        imageUrl: v2DesktopSrc(media(WAYQECHA, 'gallery-2')),
        imageAlt: 'Main lodge shared spaces overlooking the mountains',
        imageBase: media(WAYQECHA, 'gallery-2'),
      },
      {
        title: 'Andean bear.',
        body: 'Discover the wildlife of the cloud forest through interpretive displays.',
        imageUrl: v2DesktopSrc(media(WAYQECHA, 'gallery-3')),
        imageAlt: 'Andean bear interpretive display at Wayqecha Lodge',
        imageBase: media(WAYQECHA, 'gallery-3'),
      },
      {
        title: 'Canopy walkway.',
        body: 'Suspended bridges through the forest.',
        imageUrl: v2DesktopSrc(media(WAYQECHA, 'gallery-4')),
        imageAlt: 'Suspended canopy walkway through the cloud forest',
        imageBase: media(WAYQECHA, 'gallery-4'),
      },
      {
        title: 'Among the treetops.',
        body: 'A different perspective on the canopy.',
        imageUrl: v2DesktopSrc(media(WAYQECHA, 'gallery-5')),
        imageAlt: 'View among the treetops of the Wayqecha canopy',
        imageBase: media(WAYQECHA, 'gallery-5'),
      },
      {
        title: 'Forest bridges.',
        body: 'Explore the cloud forest from above.',
        imageUrl: v2DesktopSrc(media(WAYQECHA, 'gallery-6')),
        imageAlt: 'Forest bridges through the Wayqecha cloud forest',
        imageBase: media(WAYQECHA, 'gallery-6'),
      },
      {
        title: 'Private cabins.',
        body: 'Accommodation surrounded by nature.',
        imageUrl: v2DesktopSrc(media(WAYQECHA, 'gallery-7')),
        imageAlt: 'Private cabins at Wayqecha Lodge surrounded by nature',
        imageBase: media(WAYQECHA, 'gallery-7'),
      },
      {
        title: 'Exploring together.',
        body: 'Time in the mountains with family and friends.',
        imageUrl: v2DesktopSrc(media(WAYQECHA, 'gallery-8')),
        imageAlt: 'Guests exploring the mountains around Wayqecha Lodge',
        imageBase: media(WAYQECHA, 'gallery-8'),
      },
      {
        title: 'Shared meals.',
        body: 'Dining together at the lodge.',
        imageUrl: v2DesktopSrc(media(WAYQECHA, 'gallery-9')),
        imageAlt: 'Shared meals at Wayqecha Lodge',
        imageBase: media(WAYQECHA, 'gallery-9'),
      },
      {
        title: 'Dining room.',
        body: 'A welcoming open space with mountain views.',
        imageUrl: v2DesktopSrc(media(WAYQECHA, 'gallery-10')),
        imageAlt: 'Dining room at Wayqecha Lodge with mountain views',
        imageBase: media(WAYQECHA, 'gallery-10'),
      },
      {
        title: 'Local cuisine.',
        body: 'Freshly prepared meals.',
        imageUrl: v2DesktopSrc(media(WAYQECHA, 'gallery-11')),
        imageAlt: 'Local cuisine served at Wayqecha Lodge',
        imageBase: media(WAYQECHA, 'gallery-11'),
      },
      {
        title: 'Dining terrace.',
        body: 'Tables overlooking the surrounding landscape.',
        imageUrl: v2DesktopSrc(media(WAYQECHA, 'gallery-12')),
        imageAlt: 'Dining terrace overlooking the Wayqecha landscape',
        imageBase: media(WAYQECHA, 'gallery-12'),
      },
    ],
  },
  galleries: [
    {
      id: 'Private Cabins',
      title: 'Wayqecha Lodge · Manu',
      photos: [
        photo(WAYQECHA, 'cabin-1', 'Private cabin at Wayqecha Lodge', 'Private Cabins · Cabin'),
        photo(WAYQECHA, 'cabin-2', 'Private cabin interior at Wayqecha Lodge', 'Private Cabins · Interior'),
        photo(WAYQECHA, 'cabin-3', 'Private cabin balcony at Wayqecha Lodge', 'Private Cabins · Balcony'),
        photo(WAYQECHA, 'cabin-4', 'Private cabin details at Wayqecha Lodge', 'Private Cabins · Details'),
      ],
    },
    {
      id: 'Common areas & amenities',
      title: 'Wayqecha Lodge · Manu',
      photos: [
        photo(WAYQECHA, 'gallery-1', 'Lodge buildings surrounded by cloud forest', 'Common areas · Lodge buildings'),
        photo(WAYQECHA, 'gallery-2', 'Shared spaces overlooking the mountains', 'Common areas · Main lodge'),
        photo(WAYQECHA, 'gallery-3', 'Andean bear interpretive display', 'Common areas · Andean bear'),
        photo(WAYQECHA, 'gallery-4', 'Suspended bridges through the forest', 'Common areas · Canopy walkway'),
        photo(WAYQECHA, 'gallery-5', 'A different perspective on the canopy', 'Common areas · Among the treetops'),
        photo(WAYQECHA, 'gallery-6', 'Explore the cloud forest from above', 'Common areas · Forest bridges'),
        photo(WAYQECHA, 'gallery-7', 'Accommodation surrounded by nature', 'Common areas · Private cabins'),
        photo(WAYQECHA, 'gallery-8', 'Time in the mountains with family and friends', 'Common areas · Exploring together'),
        photo(WAYQECHA, 'gallery-9', 'Dining together at the lodge', 'Common areas · Shared meals'),
        photo(WAYQECHA, 'gallery-10', 'A welcoming open space with mountain views', 'Common areas · Dining room'),
        photo(WAYQECHA, 'gallery-11', 'Freshly prepared meals', 'Common areas · Local cuisine'),
        photo(WAYQECHA, 'gallery-12', 'Tables overlooking the surrounding landscape', 'Common areas · Dining terrace'),
      ],
    },
  ],
  science: {
    eyebrow: 'WAYQECHA RESEARCH HUB',
    headline: 'Science is part of the stay',
    lede: 'The Wayqecha Cloud Forest Biological Station operates adjacent to the lodge. Guests can learn about active research projects, meet resident biologists and discover the conservation work that their booking supports.',
    metrics: [
      { value: '330+', title: 'Recorded bird species' },
      { value: '580 ha', title: 'Protected forest' },
      { value: 'ACCA', title: 'Non-profit managed' },
    ],
    methods: [
      {
        title: 'Climate change monitoring',
        body: 'Tracking how the cloud line and local species respond to changing temperatures along the Andean gradient.',
        iconSrc: '/ds/icons/science.svg',
      },
      {
        title: 'Orchid conservation',
        body: 'Documentation and protection of high-altitude orchids, with over 200 species recorded within the reserve.',
        iconSrc: '/ds/icons/leaf.svg',
      },
      {
        title: 'Andean bear project',
        body: 'Monitoring and habitat protection for the spectacled bear through camera traps and community outreach.',
        iconSrc: '/ds/icons/binoculars.svg',
      },
    ],
    note: 'Every booking at Wayqecha Lodge directly funds ongoing conservation operations at the Biological Station.',
    showCard: false,
  },
  banner: {
    title: 'Design your own journey.',
    description:
      'Create a personalised cloud forest journey at Wayqecha around your interests, pace and travel dates.',
  },
  inclusions: [
    { title: 'Full board meals', body: 'Breakfast, lunch & dinner. Hearty local ingredients.', icon: '/ds/icons/dining.svg' },
    { title: 'Rubber boots', body: 'Provided for cloud forest trails.', icon: '/ds/icons/hiker.svg' },
    { title: 'Hot shower', body: 'Solar-heated water and 220V outlets.', icon: '/ds/icons/information.svg' },
    { title: 'Expert naturalist guide', body: 'Certified bilingual guide specialising in montane ecology.', icon: '/ds/icons/binoculars.svg' },
    { title: 'ACCA station access', body: 'Visit research facilities and climate monitoring sites.', icon: '/ds/icons/science.svg' },
    { title: 'Canopy Walkway access', body: 'Access to the 146-metre suspended bridge system.', icon: '/ds/icons/ecosystem.svg' },
    { title: 'Private transport', body: 'Pick-up and return from Cusco.', icon: '/ds/icons/4x4.svg' },
    { title: 'Satellite WiFi', body: 'Limited to the common area.', icon: '/ds/icons/information.svg' },
    { title: 'Filtered drinking water', body: 'Available throughout the day.', icon: '/ds/icons/information.svg' },
  ],
  showReviews: false,
  faq: {
    eyebrow: 'COMMON QUESTIONS',
    headline: 'About Wayqecha Lodge',
    lede: 'Everything you need to know before arriving.',
    items: [
      {
        question: 'Is there electricity?',
        answer:
          'There is electricity with 220V outlets in each room for phone and camera charging. Evening lighting is available throughout the lodge and common areas.',
      },
      {
        question: 'Can I visit the lodge without booking an experience?',
        answer: 'Visits are arranged through our programmes, with guiding and transport included.',
      },
      {
        question: 'What is the fitness level required?',
        answer:
          'Moderate. Daily trails vary, from gentle walks to more demanding hikes. A reasonable level of fitness is expected.',
      },
      {
        question: 'Is the lodge suitable for families with children?',
        answer:
          'Yes, from age 8. The guides are experienced with young guests and adapt the pace accordingly.',
      },
      {
        question: 'What should I pack for the lodge?',
        answer:
          'Rubber boots and rain gear are provided. Bring quick-dry trousers, a warm jacket, mid-layer fleece, waterproof jacket, insect repellent (DEET), sunscreen, binoculars, headlamp and camera. Further details are provided for each experience.',
      },
    ],
  },
  booking: {
    imageBase: media(WAYQECHA, 'stay'),
    imageAlt: 'Stay at Wayqecha Lodge in the cloud forest',
    eyebrow: 'READY TO STAY HERE?',
    headline: 'Choose your experience',
    body: 'Compare programmes by length and depth. Every stay is all-inclusive from Cusco with expert guiding and full board at the lodge.',
    showStartingPrice: true,
    facts: [
      { label: 'Shortest programme', value: '3 days · 2 nights' },
      { label: 'Group size', value: '2–8 people' },
      { label: 'Departure', value: 'Cusco City' },
      { label: 'Availability', value: 'Year-round' },
    ],
    primaryLabel: 'See our experiences',
    primaryHref: '#experiences',
    enquire: false,
    navCtaLabel: 'Book now',
  },
}

export const LODGE_DETAILS: Record<string, LodgeDetailData> = {
  soqtapata: SOQTAPATA_LODGE,
  romero: ROMERO_LODGE,
  mbl: MBL_LODGE,
  mlc: MLC_LODGE,
  wayqecha: WAYQECHA_LODGE,
}
