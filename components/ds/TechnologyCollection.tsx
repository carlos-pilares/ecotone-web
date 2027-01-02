import { InteractiveCard } from '@/components/ds/InteractiveCard'
import { SectionOpening } from '@/components/ds/SectionOpening'

import './ds.css'

export type TechnologyCard = {
  title: string
  description: string
  imageUrl: string
  imageAlt: string
  imageBase?: string
}

export function TechnologyCollection({ cards }: { cards: TechnologyCard[] }) {
  return (
    <section className="ds-technology-collection">
      <div className="ds-technology-collection__opening">
        <SectionOpening eyebrow="EXCLUSIVE TECHNOLOGY" headline="A commitment to preserving pristine nature." />
      </div>
      <div className="ds-technology-collection__cards">
        {cards.map((card) => (
          <InteractiveCard
            key={card.title}
            layout="photo"
            action="none"
            surface="cream"
            title={card.title}
            description={card.description}
            imageUrl={card.imageUrl}
            imageAlt={card.imageAlt}
            imageBase={card.imageBase}
          />
        ))}
      </div>
    </section>
  )
}
