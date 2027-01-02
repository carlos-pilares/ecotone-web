'use client'

import { IconPlus } from '@/components/ds/icons'
import { MediaRail, type MediaRailItem } from '@/components/ds/MediaRail'
import { SectionOpening } from '@/components/ds/SectionOpening'
import { EcotoneIconButton } from '@/components/ui/EcotoneIconButton'

import './ds.css'

const FACILITIES: MediaRailItem[] = [
  {
    title: 'Main terrace & dining.',
    body: 'Shared meals and time together at the lodge.',
    imageUrl: '/ds/lodge/facilities/terrace.jpg',
    imageAlt: 'Main terrace and dining',
  },
  {
    title: 'Nature library.',
    body: 'Field guides and resources for exploring biodiversity.',
    imageUrl: '/ds/lodge/facilities/library.jpg',
    imageAlt: 'Nature library',
  },
  {
    title: 'Research common area.',
    body: 'Discover the work of the adjacent research station.',
    imageUrl: '/ds/lodge/facilities/research.jpg',
    imageAlt: 'Research common area',
  },
  {
    title: 'Trail entrance.',
    body: 'Access to the surrounding cloud forest.',
    imageUrl: '/ds/lodge/facilities/trail.jpg',
    imageAlt: 'Trail entrance',
  },
  {
    title: 'ForestWhisper® lounge.',
    body: 'Discover the sounds of the forest.',
    imageUrl: '/ds/lodge/facilities/forestwhisper.jpg',
    imageAlt: 'ForestWhisper lounge',
  },
  {
    title: 'Reserve views.',
    body: 'The landscape surrounding Soqtapata.',
    imageUrl: '/ds/lodge/facilities/views.jpg',
    imageAlt: 'Reserve views',
  },
]

export function LodgeFacilities({
  eyebrow = 'FACILITIES',
  headline = 'Common areas & amenities',
  lede = 'The lodge was designed to blur the boundary between indoors and the forest. Most guests spend their evenings on the main terrace — the forest sounds do the rest.',
  items = FACILITIES,
  onOpenGallery,
}: {
  eyebrow?: string
  headline?: string
  lede?: string
  items?: MediaRailItem[]
  onOpenGallery?: (imageBase?: string) => void
}) {
  return (
    <section className="ds-section ds-lodge-facilities">
      <div className="ds-section__inner">
        <SectionOpening eyebrow={eyebrow} headline={headline} lede={lede} />
      </div>
      <MediaRail
        items={items}
        label="Lodge facilities"
        size="lodge"
        onItemClick={onOpenGallery ? (item) => onOpenGallery(item.imageBase) : undefined}
        footerStart={
          <div className="ds-lodge-facilities__gallery">
            <p>View all photos</p>
            <EcotoneIconButton
              surface="light"
              aria-label="View all photos"
              aria-haspopup="dialog"
              onClick={() => onOpenGallery?.()}
              icon={<IconPlus tone="light" size={24} />}
            />
          </div>
        }
      />
    </section>
  )
}
