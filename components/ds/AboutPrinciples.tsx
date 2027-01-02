import { InteractiveCard } from '@/components/ds/InteractiveCard'
import { V2Picture } from '@/lib/v2/picture'

import './ds.css'

const PRINCIPLES = [
  {
    eyebrow: '01',
    title: 'Immersive by design',
    description:
      'Our journeys follow real ecological transitions: from cloud forest to rainforest, from high Andes to Amazon lowlands. Every route is designed to reveal how nature changes, connects, and regenerates.',
  },
  {
    eyebrow: '02',
    title: 'Led by local knowledge',
    description:
      'Travellers are guided by people who understand each landscape deeply: naturalist guides, field teams, hosts, researchers, and conservation practitioners who live close to these ecosystems.',
  },
  {
    eyebrow: '03',
    title: 'Connected to conservation',
    description:
      'Every experience supports a wider conservation ecosystem. Each booking helps sustain the people, projects, and protected landscapes working to keep these forests alive.',
  },
  {
    eyebrow: '04',
    title: 'Built for meaningful travellers',
    description:
      'We design journeys for families, universities, companies, specialist groups, and independent travellers seeking more than a standard tour, experiences with purpose, learning, and connection.',
  },
]

export function AboutPrinciples({
  imageBase,
  imageAlt = 'Rainforest landscape',
}: {
  imageBase?: string
  imageAlt?: string
} = {}) {
  return (
    <section className="ds-section ds-about-principles">
      <div className="ds-section__inner ds-about-principles__layout">
        <div className="ds-about-principles__intro">
          <p className="ds-eyebrow">WHAT MAKES US DIFFERENT</p>
          <h2 className="ds-h2">Four principles behind every Ecotone journey.</h2>
          <p className="ds-body">People, purpose and respect for the natural world guide every journey.</p>
          {imageBase ? (
            <V2Picture base={imageBase} alt={imageAlt} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/ds/programme/how-it-works.jpg" alt={imageAlt} />
          )}
        </div>
        <div className="ds-about-principles__cards">
          {PRINCIPLES.map((principle) => (
            <InteractiveCard
              key={principle.title}
              layout="editorial"
              action="none"
              surface="cream"
              eyebrow={principle.eyebrow}
              title={principle.title}
              description={principle.description}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
