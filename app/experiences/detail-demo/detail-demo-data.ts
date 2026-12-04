import type {
  ExperienceDetailDocument,
  ExperienceDetailImage,
  ExperienceDetailMedia,
} from '@/components/experience-detail/types'

const PARENT_EXPERIENCE = '/experiences/family-discovery-quest-5d-4n'
/** Booking card / legacy fields that still require a concrete src string. */
const SLOT = '/experiences/detail-demo/image-slot.svg'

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

/** Demo helper: a real photograph (brief must not render). */
function photo(src: string, alt: string): ExperienceDetailImage {
  return { src, alt }
}

function media(
  layout: ExperienceDetailMedia['layout'],
  images: ExperienceDetailImage[],
): ExperienceDetailMedia {
  return { layout, images }
}

/**
 * Family Discovery Quest 5D · 4N — day-by-day content from WeTravel source PDF
 * (fullpage_snapshot_www_wetravel_com_2026-08-31-14-40-46.pdf).
 *
 * Image assets are intentional development slots only.
 * Source PDF truncates mid–Day 4; Day 5 is not present in the snapshot.
 */
export const DETAIL_DEMO_DOC: ExperienceDetailDocument = {
  experienceName: 'Family Discovery Quest',
  durationLabel: '5 Days / 4 Nights',
  locationLabel: 'Manu Biosphere Reserve, Peru',
  audienceLabel: 'For families',
  parentExperienceHref: PARENT_EXPERIENCE,
  parentExperienceLabel: 'Family Discovery Quest',
  heroBadges: ['Signature Expeditions', 'Manu Road'],
  breadcrumbRouteLabel: 'Manu Road',
  breadcrumbExperienceLabel: 'Family Discovery Quest 5D · 4N',
  tagline: 'From highland mist to deep rainforest, five days into Manu.',
  introImage: {
    src: '',
    alt: 'Family Discovery Quest hero — family in Manu cloud forest / rainforest context',
    photographyBrief:
      'HERO — Family Discovery Quest\nFamily exploring cloud forest or rainforest together (landscape)',
  },
  intro:
    'A day-by-day look at the Family Discovery Quest — from Cusco through the cloud forest and into the Amazon. Scroll to explore what each day feels like.',
  pageNav: {
    leadName: 'Family Discovery Quest',
    leadDays: '5D · 4N',
    fromAriaLabel: 'From 2450 US dollars per person',
    fromLabel: 'From',
    fromNum: '$2,450',
    fromSub: 'per person',
    bookHref: '',
    bookLabel: 'Book now',
    links: [
      { href: `${PARENT_EXPERIENCE}#overview`, label: 'Overview', className: 'pnav-top pnav-item' },
      { href: '#itinerary', label: 'Itinerary', className: 'pnav-top pnav-item active' },
      {
        href: `${PARENT_EXPERIENCE}#lodges`,
        label: 'Lodge',
        className: 'pnav-top pnav-item',
        dataActiveWhen: 'lodges,wildlife',
      },
      {
        href: `${PARENT_EXPERIENCE}#includes`,
        label: 'Included',
        className: 'pnav-top pnav-item',
        dataActiveWhen: 'includes,tech',
      },
      {
        href: `${PARENT_EXPERIENCE}#media`,
        label: 'Gallery',
        className: 'pnav-top pnav-item',
        dataActiveWhen: 'media,when',
      },
      {
        href: `${PARENT_EXPERIENCE}#before-you-go`,
        label: 'Good to know',
        className: 'pnav-top pnav-item',
        dataActiveWhen: 'before-you-go,reviews,resources',
      },
      {
        href: `${PARENT_EXPERIENCE}#terms`,
        label: 'Terms',
        className: 'pnav-top pnav-item',
        dataActiveWhen: 'terms',
      },
      { href: `${PARENT_EXPERIENCE}#faq`, label: 'FAQs', className: 'pnav-top pnav-item' },
    ],
  },
  bookingSummary: {
    experienceName: 'Family Discovery Quest',
    imageSrc: SLOT,
    imageAlt: 'Family Discovery Quest',
    route: 'Manu Road',
    duration: '5D · 4N',
    programType: 'Signature Expeditions',
    priceLine: 'From $2,450',
    priceSub: 'per person',
  },
  overview: {
    id: 'overview',
    eyebrow: 'Overview',
    title: 'Family Discovery Quest',
    durationLabel: '5 days · 4 nights',
    heroImage: slot(
      'OVERVIEW — Day panel',
      'Family exploring the Manu cloud forest together — parent and child actively participating in the Family Quest',
    ),
    blocks: [
      {
        id: 'overview-story',
        title: 'Discovering and Telling the Story Together',
        body: 'This Ecotone family journey is designed as an immersive expedition to create shared family memories, where parents and children experience a real adventure together in one of the most important biological corridors on Earth: the Manu Biosphere Reserve.\n\nOver five days and four nights, the family travels through the Andes-Amazon transition, moving from cloud forest to lowland rainforest and wetlands. What makes this journey truly unique is not only the destination but the mission that guides it: children are invited to become environmental journalists, young researchers and the leaders of their own conservation quest, while their families accompany them as part of the tribe.\n\nAccompanied by specialised guides, local scientists and Ecotone\'s educational approach, each activity is woven into a continuous narrative of exploration, learning and family connection. Every day introduces a new mission, guided by a personal booklet with field challenges, questions and moments to document as a family through notes, observations and short videos.\n\nThis is not a trip to simply observe the rainforest, but to understand it, feel it and tell its story together as a family.',
        media: media('single', [
          slot(
            'OVERVIEW — Family Quest mission',
            'Parents and children documenting the forest together — notebooks, binoculars, shared observation',
          ),
        ]),
        callout: {
          variant: 'tip',
          title: 'A surprise at the end',
          body: "By the end of the journey, these discoveries become part of a special surprise gift designed to preserve each family's memories from the Family Discovery Quest.",
        },
      },
      {
        id: 'overview-kickoff',
        title: 'Family Quest Kick-off Briefing',
        body: 'The day before departure, families are invited to a short afternoon briefing at one of our centrally located partner venues in Cusco. Over coffee or a warm drink, we introduce the journey, answer final questions and create excitement for the adventure ahead.\n\nFor children, this is the official kick-off of their Family Quest. They receive their Explorer Family Kit, including field notebooks, binoculars, welcome items and the tools they will use to observe, document and tell the story of Manu. By the next morning, everyone arrives prepared, connected and ready to begin the expedition.',
        media: media('single', [
          slot(
            'OVERVIEW — Kick-off briefing',
            'Cusco partner venue briefing — children receiving Explorer Family Kit with notebooks and binoculars',
          ),
        ]),
        callout: {
          variant: 'info',
          body: 'Food and drinks ordered during the briefing are not included.',
        },
      },
    ],
  },
  days: [
    {
      id: 'day-1',
      dayNumber: 1,
      title: 'From Andes to Cloud Forest',
      intro: 'Into the Cloud Forest: The First Mission',
      heroImage: slot(
        'DAY 1 — Day panel',
        'Andes to cloud forest gateway / Acjanaco or Wayqecha landscape',
      ),
      activities: [
        {
          id: 'd1-pickup',
          kind: 'transfer',
          tone: 'heroic',
          title: 'Family Pick-up and Andes Crossing',
          departure: { label: 'Cusco', time: '05:00 hs' },
          arrival: { label: 'Cloud Forest (Acjanaco / Wayqecha)', time: '09:00 hs' },
          transportMode: 'Private vehicle',
          body: 'The journey begins before dawn with a private pick-up in Cusco, but the early start is planned to feel smooth and comfortable. Families settle into their private transport with time to rest, get warm and ease into the day, with coffee, coca tea, water and support on board before the picnic breakfast.\n\nAs the route crosses the high Andes, the landscapes begin to shift dramatically, from the ancient chullpas of Ninamarca to the vibrant valley of Paucartambo, setting the stage for the adventure ahead. Throughout the journey, the guide actively engages with the children, who take on their role as leaders of the Family Quest.',
          media: media('single', [
            slot(
              'DAY 1 — Andes crossing',
              'Private vehicle journey from Cusco toward Acjanaco / Manu Road highland landscapes',
            ),
          ]),
        },
        {
          id: 'd1-acjanaco',
          kind: 'static',
          tone: 'warm',
          title: 'Acjanaco Gateway Picnic: The Mission Begins',
          location: 'Acjanaco Ranger Station',
          startTime: '08:30 hs',
          body: 'Arrival at the Acjanaco control post marks the official entrance to Manu National Park and the first real chapter of the Family Quest. Surrounded by sweeping mountain views and the first signs of the cloud forest, families enjoy a warm picnic breakfast in one of the most meaningful gateways to the reserve.\n\nHere, the guide introduces the children to their mission as young expedition leaders and environmental reporters. Together, they review the route map, understand where the journey is heading, and begin to connect the landscapes around them with the story they are about to explore. There is also time to visit the park ranger museum before continuing the descent. By this point, the children are warmed up, engaged, and ready: the mission is no longer an idea: it has officially begun.',
          media: media('single', [
            slot(
              'DAY 1 — Acjanaco picnic breakfast',
              'Family picnic/breakfast at Acjanaco Ranger Station with mountain / cloud forest gateway views',
            ),
          ]),
        },
        {
          id: 'd1-quest-begins',
          kind: 'static',
          tone: 'heroic',
          title: 'Cloud Forest: The Family Quest Begins',
          location: 'Wayqecha Cloud Forest Lodge',
          startTime: '10:30 hs',
          duration: '1 hour',
          body: "After breakfast at Acjanaco, inside the Manu Biosphere Reserve, families enter the first cloud forest conservation area. The research team introduces children to their roles as young environmental journalists and expedition leaders for the Family Quest.\n\nThis activity helps families adapt while understanding their mission. Through simple, hands-on dynamics, children explore how the forest, its species, water, climate and people are interconnected, and their role in observing and telling Manu's story.\n\nMore than an introduction, it is a practical, participatory moment where children lead and curiosity drives learning. Surrounded by hummingbirds and forest sounds, this marks the true beginning of the Family Quest.",
          media: media('grid', [
            // Demo: real image fills the dominant frame completely (no photography brief).
            photo(
              'https://cdn.sanity.io/images/xri8lfrx/production/484b6a3b0fff0b8a8206b43330c59ba83c19a9a5-2800x1865.webp?w=1600&q=80&fit=max&auto=format',
              'Cloud forest and Manu landscape — Family Quest kick-off context',
            ),
            slot(
              'DAY 1 — Quest briefing circle',
              'Family and guides sitting outdoors for the Family Quest introduction',
              'supporting',
            ),
            slot(
              'DAY 1 — Child with quest card',
              'Child holding up a Family Quest identity card during the activity',
              'supporting',
            ),
          ]),
        },
        {
          id: 'd1-lunch',
          kind: 'static',
          tone: 'warm',
          title: 'Lunch Above the Clouds',
          location: 'Wayqecha Cloud Forest Lodge',
          startTime: '13:00 hs',
          body: "After the morning's cloud forest missions, families enjoy a relaxed lunch surrounded by sweeping valley views. The meal is designed to be flexible and child-friendly, with options adapted to dietary needs and served either as a plated lunch or buffet, depending on the group size.\n\nThis pause gives everyone time to rest, recharge and enjoy the lodge facilities before the next stage of the journey. Children can continue sharing discoveries, reviewing notes or simply relaxing with their families before the next mission begins.",
          media: media('single', [
            slot(
              'DAY 1 — Lunch above the clouds',
              'Family lunch at Wayqecha Lodge with cloud forest / valley views',
            ),
          ]),
        },
        {
          id: 'd1-andean-bear',
          kind: 'static',
          tone: 'heroic',
          title: 'Discovering the Life of the Andean Bear',
          location: 'Wayqecha Bear Centre',
          startTime: '14:30 hs',
          duration: '45 minutes',
          body: 'After lunch, the journey continues with one of the key learning moments of the day: the Andean Bear Interpretation Centre. Here, children discover why the Andean bear is such an iconic species of the cloud forest, not only because of its role in biodiversity and seed dispersal, but also because it is at the heart of important research and conservation efforts.\n\nDesigned as a hands-on learning space, the centre invites young conservationists to explore through curiosity, questions, notes and games. It is a moment to understand what we protect by first learning how the forest works.\n\nThen, using technology, children can step into the secret world of the Andean bear, tracing its silent paths through the forest and uncovering the invisible threads that connect all life.',
          media: media('carousel', [
            slot(
              'DAY 1 — Andean Bear Interpretation Centre',
              'Interior of the Bear Centre with educational displays / Ukuku interpretation space',
            ),
            slot(
              'DAY 1 — Bear Centre learning',
              'Children and families in a guided hands-on session inside the Bear Centre',
            ),
            slot(
              'DAY 1 — Bear Centre detail',
              'Close observation of exhibits / plants or interpretation panels in the Bear Centre',
            ),
            slot(
              'DAY 1 — Andean bear habitat context',
              'Cloud forest slope near the Bear Centre — habitat context for the species',
            ),
          ]),
        },
        {
          id: 'd1-canopy',
          kind: 'static',
          tone: 'heroic',
          title: 'Canopy Walkway: Cloud Catcher Living Laboratory',
          location: 'Wayqecha Conservation Area: Bear Trail',
          startTime: '10:30 hs',
          duration: '1 hour, 30 minutes',
          body: 'The experience continues along the Canopy Walkway, which connects to the long-term Cloud Catcher Experiment, a living laboratory spread across the mountain. Sensors measuring humidity, wind, and forest growth reveal how scientists study climate change and its potential impact on cloud forests. Children explore this open-air laboratory, collecting observations and records using EcoSpeciesExplorer.',
          media: media('single', [
            slot(
              'DAY 1 — Canopy Walkway / Cloud Catcher',
              'Family on Wayqecha canopy walkway or Cloud Catcher living laboratory in misty cloud forest',
            ),
          ]),
        },
        {
          id: 'd1-evening',
          kind: 'static',
          tone: 'warm',
          title: 'Family Reflection & Cloud Forest Evening',
          location: 'Wayqecha Cloud Forest Lodge',
          duration: '02 hours',
          body: 'After the final activity of the day, families have time to return, freshen up and slow down before dinner. This is a meaningful moment for the first family reflection: children can record their first video journals, share what surprised them, and begin shaping the story they are telling as young environmental reporters.\n\nDinner brings everyone together after a full day of discovery. As night settles in, the cloud forest becomes colder and quieter, inviting a relaxed evening at the lodge. Children may paint, continue their field notes or enjoy a bear-themed movie, while parents unwind with something warm or one of the signature cocktails at the bar.\n\nIt is a gentle close to the first day, a time to rest, reconnect as a family and recharge for the next stage of the journey.',
          media: media('single', [
            slot(
              'DAY 1 — Family reflection evening',
              'Children journaling or reflecting indoors at Wayqecha after the first day',
            ),
          ]),
        },
        {
          id: 'd1-overnight',
          kind: 'static',
          tone: 'warm',
          title: 'Overnight at Wayqecha Lodge',
          location: 'Wayqecha Cloud Forest Lodge',
          body: 'Wayqecha, meaning “brother” in Quechua, is located in the Kosñipata district of Paucartambo province, in the Cusco region. Set beside Manu National Park and within its Buffer Zone, the lodge offers a privileged gateway into the cloud forest.\n\nMore than an accommodation, Wayqecha is also a biological station owned by one of the leading NGOs working for conservation across the Manu Biosphere Reserve. With more than 25 years of experience, its team of biologists and conservationists has helped protect, study and understand this unique landscape; a mission Ecotone is privileged to support through this partnership.',
          media: media('plus-one', [
            slot(
              'DAY 1 — Wayqecha overnight',
              'Exterior of Wayqecha Lodge with cloud forest mountain context',
            ),
            slot(
              'DAY 1 — Wayqecha cabin',
              'Private family cabin interior or exterior at Wayqecha',
              'supporting',
            ),
          ]),
          callouts: [
            {
              variant: 'info',
              title: 'Check-in / Check-out',
              body: 'Check-in 11:00 hs · Check-out 10:00 hs',
            },
            {
              variant: 'included',
              title: 'Lodge',
              body: 'Private country cabins / Private bathroom with hot shower / Queen-size bed / Comfortable armchairs / Cloud forest view.',
            },
            {
              variant: 'included',
              body: 'Every stay contributes to conservation efforts in Wayqecha and across the wider Manu Biosphere Reserve.',
            },
          ],
        },
      ],
    },
    {
      id: 'day-2',
      dayNumber: 2,
      title: 'From the Clouds to the Rainforest',
      intro: 'The Next Mission: Road to the Rainforest',
      heroImage: slot(
        'DAY 2 — Day panel',
        'Cloud forest descending toward rainforest along Manu Road',
      ),
      activities: [
        {
          id: 'd2-birding',
          kind: 'static',
          tone: 'heroic',
          title: 'Optional Sunrise Birding and Field Journaling',
          location: 'Wayqecha Cloud Forest Lodge',
          startTime: '06:00 hs',
          duration: '1 hour, 15 minutes',
          body: "For early risers, the day can begin with one of the cloud forest’s most breathtaking spectacles: morning bird activity. Short trails around the cabins or the main viewpoint offer incredible opportunities to observe birds moving through the mist, while the Manu Road begins to descend into the rainforest below.\n\nThis optional activity is a beautiful way to wake up with the forest, sharpen observation skills and enter expedition mode for the day ahead. Children can continue their field journaling, recording species, sounds, colours and first impressions before the next mission begins.",
          media: media('single', [
            slot(
              'DAY 2 — Sunrise birding',
              'Morning birding near Wayqecha cabins or viewpoint in misty cloud forest',
            ),
          ]),
          callouts: [
            {
              variant: 'info',
              body: 'Start times may vary depending on the season and weather conditions.',
            },
          ],
        },
        {
          id: 'd2-breakfast',
          kind: 'static',
          tone: 'warm',
          title: 'Warm Breakfast and Morning Recharge',
          location: 'Wayqecha Cloud Forest Lodge',
          startTime: '07:00 hs',
          body: 'After the optional early birding, families gather for a warm breakfast before continuing into the next exploration of the day. It is a relaxed moment to enjoy the cloud forest landscape, have a coffee, walk through the gardens, read a book or spend time in the common areas.\n\nFor children, this pause helps them recharge before the next mission, giving them time to rest, play and get ready for the trails and hands-on activities ahead.',
          media: media('single', [
            slot(
              'DAY 2 — Warm breakfast',
              'Family breakfast at Wayqecha Lodge overlooking cloud forest',
            ),
          ]),
        },
        {
          id: 'd2-camera-trap',
          kind: 'static',
          tone: 'heroic',
          title: 'Camera Trap Mission: Tracking Wildlife',
          location: 'Wayqecha Conservation Area',
          startTime: '09:00 hs',
          duration: '2 hours',
          body: "After breakfast, families explore cloud forest trails on a hands-on biodiversity mission. Guided by resident biologists, children act as young conservationists, following clues and learning how scientists study elusive wildlife.\n\nBefore entering the trails, the group receives a brief introduction to camera traps and their role in monitoring biodiversity. These forests are home to Andean bears and a wide range of species, including birds, foxes, dwarf deer and pumas.\n\nThe mission ends with the installation of camera traps, allowing families to contribute to ongoing monitoring efforts. Using EcoSpeciesExplorer, children learn to recognise local wildlife and understand each species' role in the ecosystem.\n\nTo close, children create masks of their favourite animals and test the newly installed camera traps, combining science, play and conservation in one shared experience.",
          media: media('grid', [
            slot(
              'DAY 2 — Camera trap field activity',
              'Child looking through binoculars during camera trap mission in Wayqecha forest',
            ),
            slot(
              'DAY 2 — Camera trap detail',
              'Children examining a find or camera trap equipment with biologists',
              'supporting',
            ),
            slot(
              'DAY 2 — Forest trail',
              'Children hiking a sunlit cloud forest trail during the mission',
              'supporting',
            ),
          ]),
        },
        {
          id: 'd2-lunch-depart',
          kind: 'static',
          tone: 'warm',
          title: 'Lunch and Departure',
          location: 'Wayqecha Cloud Forest Lodge',
          startTime: '12:30 hs',
          body: 'Families enjoy a brief early lunch before preparing for the next stage of the journey. This is the moment to get luggage ready, take a short pause and settle everything before departing along the famous Manu Road toward the rainforest.',
          media: media('single', [
            slot(
              'DAY 2 — Lunch before departure',
              'Early lunch at Wayqecha before departing along Manu Road',
            ),
          ]),
        },
        {
          id: 'd2-manu-road',
          kind: 'transfer',
          tone: 'heroic',
          title: 'Journey Along Manu Road',
          departure: { label: 'Wayqecha Cloud Forest Lodge', time: '14:00 hs' },
          arrival: { label: 'Manu Bio-Lodge', time: '18:00 hs' },
          transportMode: 'Private vehicle',
          body: 'After lunch, the journey continues slowly along the famous Manu Road, descending from the cloud forest toward the rainforest. Surrounded by streams, waterfalls, forest tunnels and extraordinary biodiversity, the road itself becomes part of the expedition.\n\nA waterfall stop along the route offers a refreshing pause before continuing toward the next destination in the rainforest.\n\nAlong the way, families make strategic stops to observe the changing landscape and search for wildlife. Birds are often active along the route, and with luck, sightings may include quetzals, monkeys or other mammals moving through the forest. EcoSpeciesExplorer helps children connect what they see with species names, behaviours and habitats, strengthening their role as young reporters.',
          media: media('grid', [
            slot(
              'DAY 2 — Manu Road descent',
              'Wide landscape of Manu Road descending through cloud forest toward rainforest',
            ),
            slot(
              'DAY 2 — Roadside wildlife',
              'Squirrel monkeys or other mammals observed along Manu Road',
              'supporting',
            ),
            slot(
              'DAY 2 — Roadside birdlife',
              'Colourful tanager or forest bird spotted during Manu Road stops',
              'supporting',
            ),
          ]),
        },
        {
          id: 'd2-cock-of-rock',
          kind: 'static',
          tone: 'heroic',
          title: 'The Cock-of-the-Rock Dance',
          location: 'Peru Verde Conservation Area CORL',
          startTime: '16:30 hs',
          duration: '45 minutes',
          body: "As families say goodbye to the cloud forest, the descent along Manu Road includes a brief but unforgettable stop at a famous Andean Cock-of-the-Rock lek. Here, with a little luck, they can witness the dance and call of one of Peru’s most iconic birds in its natural display area.\n\nThis special moment offers a final cloud forest encounter before the journey continues toward the rainforest, passing waterfalls, misty valleys and changing landscapes along the way.",
          media: media('single', [
            slot(
              'DAY 2 — Cock-of-the-Rock lek',
              'Andean Cock-of-the-Rock at Peru Verde / CORL display area',
            ),
          ]),
          callouts: [
            {
              variant: 'important',
              body: 'Subject to weather conditions and availability.',
            },
          ],
        },
        {
          id: 'd2-dinner',
          kind: 'static',
          tone: 'warm',
          title: 'Diner time',
          location: 'Manu Bio-Lodge',
          startTime: '19:00 hs',
          body: 'Arrival at the lodge takes place later in the day, with enough time for families to settle into their cabins before dinner. The temperature has changed, the warmth of the rainforest begins to settle in, and the sounds of the forest surround every step along the lodge trails.',
          media: media('single', [
            slot(
              'DAY 2 — Arrival dinner',
              'First evening arrival / dinner atmosphere at Manu Bio-Lodge',
            ),
          ]),
        },
        {
          id: 'd2-night-walk',
          kind: 'static',
          tone: 'heroic',
          title: 'First Night in the Rainforest',
          location: 'Manu Bio-Lodge',
          startTime: '20:00 hs',
          duration: '01 hour',
          body: 'After dinner, for those who still have energy, the first night walk opens the door to the hidden life of the rainforest. Guided by entomologists leading key research projects in the area, families explore insects, amphibians, reptiles and other nocturnal species through observation, high-speed cameras and species recognition tools.\n\nThis is the perfect moment to use EcoSpeciesExplorer and take part in real discovery. In the rainforest, every night is different — and you never know when you might help document something unexpected, or even a new insect species.',
          media: media('single', [
            slot(
              'DAY 2 — First rainforest night walk',
              'Guided night walk near Manu Bio-Lodge with flashlights / entomology focus',
            ),
          ]),
        },
        {
          id: 'd2-overnight',
          kind: 'static',
          tone: 'warm',
          title: 'Overnight at Manu Bio-Lodge',
          location: 'Manu Bio-Lodge',
          body: 'Arrival at Manu Bio Lodge is followed by lunch and time to settle into the Amazon environment.',
          media: media('plus-one', [
            slot(
              'DAY 2 — Manu Bio-Lodge overnight',
              'Exterior or cabin approach at Manu Bio-Lodge in rainforest context',
            ),
            slot(
              'DAY 2 — Manu Bio-Lodge cabin',
              'Private cabin with rainforest view at Manu Bio-Lodge',
              'supporting',
            ),
          ]),
          callouts: [
            {
              variant: 'included',
              title: 'Lodge',
              body: 'Private cabins / Private bathroom with hot shower / Queen-size bed / Comfortable armchairs / Rainforest view.',
            },
            {
              variant: 'included',
              body: 'Every stay contributes to conservation efforts in Manu Bio-Lodge and across the wider Manu Biosphere Reserve.',
            },
          ],
        },
      ],
    },
    {
      id: 'day-3',
      dayNumber: 3,
      title: 'From Rainforest to Wetlands',
      intro: 'The Learning Mission Begins',
      heroImage: slot(
        'DAY 3 — Day panel',
        'Rainforest wetland / Machuwasi or Madre de Dios river landscape',
      ),
      activities: [
        {
          id: 'd3-breakfast',
          kind: 'static',
          tone: 'warm',
          title: 'Rainforest Breakfast and Morning Energy',
          location: 'Manu Bio-Lodge',
          startTime: '07:00 hs',
          body: "Breakfast is served at 7:00 a.m., giving families a nourishing start before the day's next adventure. The table may include local fruit, fresh eggs from the lodge's henhouse, omelettes, or whatever the chef prepares to surprise the group that morning.\n\nIt is a simple, warm and energising moment to recharge, enjoy the sounds of the rainforest and get ready for a full day of exploration.",
          media: media('single', [
            slot(
              'DAY 3 — Rainforest breakfast',
              'Breakfast at Manu Bio-Lodge with rainforest morning atmosphere',
            ),
          ]),
        },
        {
          id: 'd3-pini-pini',
          kind: 'static',
          title: 'Piñi Piñi Trail Discoveries',
          location: 'Manu Bio Conservation Area',
          startTime: '07:30 hs',
          duration: '1 hour, 15 minutes',
          body: "If the weather allows and breakfast finishes early, families have time for a light and fun exploration around the lodge trails before the next mission begins. A short walk toward the Piñi Piñi River leads through medicinal plant gardens, regenerating forest, old structures slowly being reclaimed by nature and the classic cable-car crossing over the river.\n\nThis is a flexible activity designed to make the most of the morning. Families who prefer a softer rhythm can rest, enjoy the lodge gardens or explore the surroundings at their own pace before continuing with the day's main adventure.",
          media: media('single', [
            slot(
              'DAY 3 — Piñi Piñi trail',
              'Cable-car crossing or trail toward Piñi Piñi River near Manu Bio-Lodge',
            ),
          ]),
        },
        {
          id: 'd3-atalaya',
          kind: 'transfer',
          tone: 'heroic',
          title: 'Road to Atalaya: Madre de Dios River',
          departure: { label: 'Manu Bio-Lodge', time: '09:00 hs' },
          arrival: { label: 'Manu Learning Centre (MLC)', time: '11:00 hs' },
          transportMode: 'Private vehicle + boat',
          body: 'After the morning activities, families travel from the lodge through the rainforest by road toward Atalaya Port. This first stretch marks the final leg of land travel before the journey shifts to the river, opening the next chapter of the Family Quest.\n\nAt Atalaya, the journey leaves the road behind and continues by boat along the river toward the Manu Learning Centre, one of the most important historic sites for conservation and research in the Manu region. From this point onward, the river becomes part of the mission.',
          media: media('single', [
            slot(
              'DAY 3 — Road to Atalaya / river transfer',
              'Road to Atalaya Port and boat journey on the Madre de Dios toward MLC',
            ),
          ]),
        },
        {
          id: 'd3-mlc',
          kind: 'static',
          tone: 'heroic',
          title: 'Becoming Researchers at the MLC',
          location: 'Manu Learning Centre (MLC)',
          startTime: '10:30 hs',
          duration: '2 hours 30 minutes',
          body: "Families arrive by boat at the Manu Learning Centre, where they are welcomed by the station's research and conservation team. This is an active field station, home to researchers, conservationists and volunteers working on real projects in the Manu region.\n\nFor a few hours, children become part of the research crew, and parents join the mission too. The activity begins with a short training session in the main hall, where the team introduces the methods used in the field, from observation and species records to biodiversity surveys.\n\nThen it is time to step outside and put learning into action. Guided by experts, families head into the surrounding trails to take part in hands-on fieldwork, learning how research supports conservation in the rainforest. At this point in the journey, the children have already begun to understand the forest, now they get to work for it.\n\nThis is a powerful moment to connect as a family with the purpose of the Family Quest, complete mission content and experience conservation from the inside. Around the station, it is always possible to encounter birds, monkeys, armadillos and other wildlife moving through the forest.",
          media: media('grid', [
            slot(
              'DAY 3 — Becoming researchers at MLC',
              'Family research training or fieldwork at Manu Learning Centre',
            ),
            slot(
              'DAY 3 — MLC field methods',
              'Hands-on biodiversity survey / species recording with MLC researchers',
              'supporting',
            ),
            slot(
              'DAY 3 — MLC forest trails',
              'Families on research trails around the Manu Learning Centre',
              'supporting',
            ),
          ]),
        },
        {
          id: 'd3-lunch-mlc',
          kind: 'static',
          tone: 'warm',
          title: 'Lunch with the Research Crew',
          location: 'Manu Learning Centre (MLC)',
          startTime: '13:00 hs',
          body: "Families pause the mission for lunch at the Manu Learning Centre, either with a box lunch or a served meal depending on the day's logistics. This is a relaxed moment to recharge alongside their new MLC trainers, share first impressions and rest after the morning's fieldwork.\n\nAfter a short break, everyone gets ready to take what they have learned into the next stage of the afternoon adventure.",
          media: media('single', [
            slot(
              'DAY 3 — Lunch with research crew',
              'Lunch at Manu Learning Centre with researchers / trainers',
            ),
          ]),
        },
        {
          id: 'd3-machuwasi',
          kind: 'static',
          tone: 'heroic',
          title: 'Machuwasi Wetland Exploration',
          location: 'Machuwasi Wetland (Salvación)',
          startTime: '15:00 hs',
          duration: '2 hours 30 minutes',
          body: 'After lunch and once the afternoon heat begins to soften, families continue toward Machuwasi, an ancient river arm that now forms a wetland full of life. A short boat transfer brings the group closer to the area, followed by a walk beside the river, crossing semi-flooded zones and forest edges where monkeys and birds are often part of the landscape.\n\nAt Machuwasi, the mission moves onto the water. Families board traditional rafts and paddle quietly across the wetland, observing aquatic birds, plants and the subtle movements that reveal how much life depends on this ecosystem. Using EcoSpeciesExplorer, children document sightings and learn how wetlands function as natural reservoirs within the Amazon system.\n\nThe exploration continues toward an elevated tower, where the landscape opens from above. Here, EcoDroneView® helps children experience the wetland like a bird, connecting the cocha, the river and the wider Amazon basin from a new perspective.\n\nThe day closes with an Amazon sunset over the wetland — a powerful and peaceful way to say goodbye to this landscape before returning to the transport and heading back to rest.',
          media: media('grid', [
            slot(
              'DAY 3 — Machuwasi wetland',
              'Traditional raft / wetland exploration at Machuwasi (Salvación)',
            ),
            slot(
              'DAY 3 — Machuwasi tower / EcoDroneView',
              'Elevated wetland viewpoint or EcoDroneView perspective over Machuwasi',
              'supporting',
            ),
            slot(
              'DAY 3 — Amazon sunset over wetland',
              'Sunset over Machuwasi wetland before return to the lodge',
              'supporting',
            ),
          ]),
        },
        {
          id: 'd3-return',
          kind: 'transfer',
          title: 'Return to the Lodge',
          departure: { label: 'Machuwasi Wetland' },
          arrival: { label: 'Manu Bio-Lodge' },
          transportMode: 'Private vehicle',
          body: 'After the Machuwasi expedition, the transport will be waiting to take families back to the lodge. It is a triumphant return after a full day of research, wetlands and discovery.\n\nOnce back, there is time for a well-earned shower, a moment to relax and dinner together to close the day.',
          media: media('single', [
            slot(
              'DAY 3 — Return to lodge',
              'Return transfer from Machuwasi toward Manu Bio-Lodge',
            ),
          ]),
        },
        {
          id: 'd3-jungle-night',
          kind: 'static',
          tone: 'heroic',
          title: 'Jungle Night at the Lagoon',
          location: 'Manu Bio-Lodge',
          startTime: '20:00 hs',
          body: 'As always in the Amazon, night is one of the best times to discover the life that awakens after dark. A guided walk around Cocha Paiche, just a few metres from the cabins, offers the perfect way to close the day surrounded by the sounds and movements of the rainforest.\n\nFamilies may encounter the resident capybara family, spot dwarf caimans along the water\'s edge, or discover the endless variety of small "monsters" that make this biological station so special: insects. With EcoSpeciesExplorer, children can identify and record what they find, turning every sighting into part of their mission.\n\nTo listen upon waking the next morning, families can also request the ForestWhisper® equipment and enjoy from their cabin the immense soundscape of the rainforest — an unforgettable way to begin the day in the Amazon.',
          media: media('plus-one', [
            slot(
              'DAY 3 — Jungle night at Cocha Paiche',
              'Night walk around Cocha Paiche near Manu Bio-Lodge cabins',
            ),
            slot(
              'DAY 3 — ForestWhisper',
              'ForestWhisper® listening experience from cabin / rainforest soundscape',
              'supporting',
            ),
          ]),
        },
        {
          id: 'd3-overnight',
          kind: 'static',
          tone: 'warm',
          title: 'Overnight at Manu Bio-Lodge',
          location: 'Manu Bio-Lodge',
          body: 'Arrival at Manu Bio Lodge is followed by lunch and time to settle into the Amazon environment.',
          media: media('single', [
            slot(
              'DAY 3 — Manu Bio-Lodge overnight',
              'Manu Bio-Lodge cabin exterior at dusk / lantern light with rainforest setting',
            ),
          ]),
          callouts: [
            {
              variant: 'included',
              title: 'Lodge',
              body: 'Private cabins / Private bathroom with hot shower / Queen-size bed / Comfortable armchairs / Rainforest view.',
            },
            {
              variant: 'included',
              body: 'Every stay contributes to conservation efforts in Manu Bio-Lodge and across the wider Manu Biosphere Reserve.',
            },
          ],
        },
      ],
    },
    {
      id: 'day-4',
      dayNumber: 4,
      title: 'Where the Mountains End',
      intro: 'The River Mission Goes Deeper',
      heroImage: slot(
        'DAY 4 — Day panel',
        'Children / family at rainforest waterfall — Where the Mountains End',
      ),
      activities: [
        {
          id: 'd4-breakfast',
          kind: 'static',
          tone: 'warm',
          title: 'Early Breakfast for the Final Expedition',
          location: 'Manu Bio-Lodge',
          startTime: '05:00 hs',
          body: 'Families rise early today for the final expedition of the journey — the day everyone has been building toward: a deeper immersion along the Madre de Dios River. Depending on weather and logistics, breakfast will either be served very early at the lodge or prepared as a boxed breakfast to take on the road.\n\nEither way, the mission begins on time. A full day of river landscapes, wildlife, water, forest and discovery awaits.',
          media: media('single', [
            slot(
              'DAY 4 — Early breakfast',
              'Very early lodge breakfast or boxed breakfast prepared for the river expedition',
            ),
          ]),
        },
        {
          id: 'd4-atalaya',
          kind: 'transfer',
          title: 'Transfer to Atalaya Port',
          departure: { label: 'Manu Bio-Lodge', time: '05:15 hs' },
          arrival: { label: 'Atalaya Port', time: '06:00 hs' },
          duration: '45 min',
          transportMode: 'Private vehicle',
          body: 'Families travel once again from the lodge to Atalaya Port, moving through the rainforest toward the river. This short transfer sets the rhythm for the day ahead, as the road journey gives way to the next stage of the',
          media: media('single', [
            slot(
              'DAY 4 — Transfer to Atalaya Port',
              'Early morning road transfer from Manu Bio-Lodge to Atalaya Port',
            ),
          ]),
        },
      ],
    },
  ],
}
