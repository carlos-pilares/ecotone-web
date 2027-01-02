/** Existing production routes used by Design System navigation fixtures. */
export const DS_ROUTES = {
  home: '/',
  experiences: '/experiences',
  routes: '/routes',
  about: '/about',
  journal: '/journal',
  terms: '/terms-of-use',
  privacy: '/privacy-policy',
  lodges: {
    soqtapata: '/lodges/soqtapata-lodge',
    manuBioLodge: '/lodges/manu-bio-lodge',
    manuLearningCentre: '/lodges/manu-learning-centre',
    wayqecha: '/lodges/wayqecha-lodge',
    romero: '/lodges/romero-rainforest-lodge',
  },
  experiencesDetail: {
    soqtapata: '/experiences/soqtapata-pristine-immersion-3d-2n',
    soqtapata4d3n: '/experiences/soqtapata-pristine-immersion-4d-3n',
    manuGradient: '/experiences/manu-gradient-expedition-4d-3n',
    andeanCloudForest: '/experiences/andean-cloud-forest-3d-2n',
    family: '/experiences/family-discovery-quest-5d-4n',
    conservationSeason: '/crees-manu',
    conservationVolunteer: '/experiences/conservation-volunteer',
    conservationInternship: '/experiences/conservation-internship',
  },
} as const

export const DS_SOCIAL = {
  instagram: 'https://www.instagram.com/ecotone.eco/',
  facebook: 'https://www.facebook.com',
  linkedin: 'https://www.linkedin.com/company/ecotone-eco/',
} as const
