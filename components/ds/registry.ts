export type DesignSystemRegistryEntry = {
  component: string
  figma: string
  code: string
  variants: string[]
}

export const DESIGN_SYSTEM_REGISTRY: DesignSystemRegistryEntry[] = [
  { component: 'Button', figma: '3200:404', code: 'components/ui/EcotoneButton.tsx', variants: ['primary', 'secondary', 'ghost', 'standard', 'compact'] },
  { component: 'IconButton', figma: '3209:2049', code: 'components/ui/EcotoneIconButton.tsx', variants: ['light', 'dark', 'accent', 'clear', 'clear-dark', 'on-cream'] },
  { component: 'TextLink', figma: '3209:2070', code: 'components/ds/EcotoneTextLink.tsx', variants: ['commercial', 'contextual', 'light', 'cream', 'dark'] },
  { component: 'Badge', figma: '3209:2103', code: 'components/ds/EcotoneBadge.tsx', variants: ['cream', 'neutral', 'plain'] },
  { component: 'Rating', figma: '3278:2676', code: 'components/ds/EcotoneRating.tsx', variants: ['light', 'dark'] },
  { component: 'Stat', figma: '3247:1186', code: 'components/ds/EcotoneStat.tsx', variants: ['desktop', 'mobile'] },
  { component: 'ExperienceCard', figma: '3264:1726', code: 'components/experience/ExperienceCard.tsx', variants: ['listing', 'editorial', 'rail', 'light', 'cream'] },
  { component: 'ReviewCard', figma: '3276:2447', code: 'components/ds/ReviewCard.tsx', variants: ['light', 'cream', 'dark'] },
  { component: 'PublicationCard', figma: '3303:3686', code: 'components/ds/PublicationCard.tsx', variants: ['desktop', 'mobile'] },
  { component: 'InteractiveCard', figma: '3220:522', code: 'components/ds/InteractiveCard.tsx', variants: ['photo', 'editorial', 'reveal', 'navigate', 'none'] },
  { component: 'Modal', figma: '3220:493 / 3220:494 / 3220:507', code: 'components/ds/EcotoneModal.tsx', variants: ['editorial', 'desktop', 'mobile'] },
  { component: 'BookingSummaryCard', figma: '3305:3909', code: 'components/ds/BookingSummaryCard.tsx', variants: ['desktop', 'mobile'] },
  { component: 'Header', figma: '3241:1087', code: 'components/ds/SiteHeader.tsx', variants: ['on-media', 'solid', 'desktop', 'mobile'] },
  { component: 'GlobalMenu', figma: '3725:6379 / 3718:6225 / 3718:6319 / 3725:6463 / 3718:6403', code: 'components/ds/GlobalMenu.tsx', variants: ['desktop', 'desktop-lodges', 'mobile-main', 'mobile-experiences', 'mobile-category', 'mobile-lodges'] },
  { component: 'Footer', figma: '3309:12427', code: 'components/ds/GlobalFooter.tsx', variants: ['Ecotone'] },
  { component: 'MetricStrip', figma: '3241:1201', code: 'components/ds/MetricStrip.tsx', variants: ['desktop', 'mobile'] },
  { component: 'SectionOpening', figma: '3202:369', code: 'components/ds/SectionOpening.tsx', variants: ['stack', 'centred', 'split', 'light', 'cream', 'dark'] },
  { component: 'EditorialSplit', figma: '3204:340', code: 'components/ds/EditorialSplit.tsx', variants: ['media-start', 'media-end', 'light', 'cream', 'dark'] },
  { component: 'CardRail', figma: '3236:2384', code: 'components/ds/CardRail.tsx', variants: ['overflow', 'no-overflow', 'solid', 'clear', 'clear-dark', 'on-cream'] },
  { component: 'PartnerLogoArtwork', figma: '3905:3516', code: 'components/ds/PartnerLogoArtwork.tsx', variants: ['16 partners'] },
  { component: 'LogoGrid', figma: '3276:2795', code: 'components/ds/LogoGrid.tsx', variants: ['desktop-6-5-5', 'mobile-2'] },
  { component: 'Partners', figma: '3905:13420', code: 'components/ds/PartnersSection.tsx', variants: ['desktop', 'mobile'] },
  { component: 'Testimonials', figma: '3276:2533', code: 'components/ds/TestimonialsSection.tsx', variants: ['cream', 'dark'] },
  { component: 'ImmersiveVideo', figma: '3241:1140', code: 'components/ds/ImmersiveVideo.tsx', variants: ['playing', 'paused'] },
  { component: 'ExperienceCollection', figma: '3691:18121', code: 'components/ds/ExperienceCollection.tsx', variants: ['grouped-rails'] },
]
