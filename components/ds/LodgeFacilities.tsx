import { MediaRail } from '@/components/ds/MediaRail'
import { SectionOpening } from '@/components/ds/SectionOpening'
import { EcotoneTextLink } from '@/components/ds/EcotoneTextLink'
import { DS_ROUTES } from '@/lib/ds/routes'

import './ds.css'

const FACILITIES = [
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

export function LodgeFacilities() {
  return (
    <section className="ds-section ds-lodge-facilities">
      <div className="ds-section__inner">
        <SectionOpening
          eyebrow="FACILITIES"
          headline="Common areas & amenities"
          lede="The lodge was designed to blur the boundary between indoors and the forest. Most guests spend their evenings on the main terrace — the forest sounds do the rest."
        />
      </div>
      <MediaRail items={FACILITIES} label="Lodge facilities" size="lodge" />
      <div className="ds-section__inner">
        <EcotoneTextLink href={DS_ROUTES.lodges.soqtapata} intent="contextual">
          View all photos
        </EcotoneTextLink>
      </div>
    </section>
  )
}
