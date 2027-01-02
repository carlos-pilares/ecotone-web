import { EditorialSplit, type EditorialSplitImage } from '@/components/ds/EditorialSplit'
import { FeatureItem } from '@/components/ds/FeatureItem'
import { DS_ROUTES } from '@/lib/ds/routes'

import './ds.css'

const FEATURES = [
  {
    title: 'All-inclusive from Cusco',
    body: 'Certified naturalist guides · pickup at your hotel',
    icon: '/ds/icons/location.svg',
  },
  {
    title: 'Exclusive eco-lodges',
    body: 'Located in high-biodiversity conservation zones',
    icon: '/ds/icons/bungalow.svg',
  },
  {
    title: 'Technology-enhanced immersion',
    body: 'EcoDroneView® · ForestWhisper® · EcoSpeciesExplorer®',
    icon: '/ds/icons/science.svg',
  },
  {
    title: 'Max 8 people per group',
    body: 'Always intimate · never a mass tour',
    icon: '/ds/icons/people.svg',
  },
  {
    title: 'Direct conservation impact',
    body: 'Every booking funds active research and local communities',
    icon: '/ds/icons/leaf-feature-32.svg',
  },
] as const

const DEFAULT_GALLERY = {
  primary: { src: '/ds/why/primary.jpg', alt: 'Guests swimming in a clear forest river' },
  support: [
    { src: '/ds/why/support-01.jpg', alt: 'Guests at a forest waterfall' },
    { src: '/ds/why/support-02.jpg', alt: 'Guest photographing the forest at dusk' },
  ] as [EditorialSplitImage, EditorialSplitImage],
}

export function WhyEcotone({
  gallery = DEFAULT_GALLERY,
}: {
  gallery?: {
    primary: EditorialSplitImage
    support: [EditorialSplitImage, EditorialSplitImage]
  }
} = {}) {
  return (
    <EditorialSplit
      content="gallery"
      surface="dark"
      media="end"
      eyebrow="WHY TRAVEL WITH US"
      accentLead="Travel deeper."
      headline="Protect what matters."
      body="Every booking directly funds conservation in the Manu Biosphere Reserve and Camanti cloud forest."
      gallery={gallery}
      features={FEATURES.map((feature) => (
        <FeatureItem
          key={feature.title}
          layout="list"
          leading="icon"
          surface="dark"
          title={feature.title}
          body={feature.body}
          icon={
            <span className="ds-feature-item__icon--invert">
              {/* Decorative brand glyphs exported from the Figma Design System. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={feature.icon} alt="" width={32} height={32} />
            </span>
          }
        />
      ))}
      linkLabel="Read our impact"
      linkHref={DS_ROUTES.about}
    />
  )
}
