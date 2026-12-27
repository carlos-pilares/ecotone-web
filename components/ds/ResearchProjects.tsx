import { MediaRail } from '@/components/ds/MediaRail'
import { SectionOpening } from '@/components/ds/SectionOpening'

import './ds.css'

const PROJECTS = [
  {
    title: 'Wildlife monitoring.',
    body: 'Camera traps and field surveys across the reserve.',
    imageUrl: '/ds/journey/conservation.jpg',
    imageAlt: 'Field team monitoring wildlife',
  },
  {
    title: 'Forest restoration.',
    body: 'Nursery work and habitat recovery with the field team.',
    imageUrl: '/ds/experience/forest.jpg',
    imageAlt: 'Cloud forest canopy',
  },
  {
    title: 'Community science.',
    body: 'Shared learning with local researchers and hosts.',
    imageUrl: '/ds/lodge/facilities/research.jpg',
    imageAlt: 'Research common area',
  },
]

export function ResearchProjects() {
  return (
    <section className="ds-section ds-research-projects">
      <div className="ds-section__inner">
        <SectionOpening
          eyebrow="PROJECTS YOU CAN JOIN"
          headline="What you will work on"
          lede="Rotations depend on season, team capacity and your duration — these are the active research and community threads in the field."
        />
      </div>
      <MediaRail items={PROJECTS} label="Research projects" />
    </section>
  )
}
