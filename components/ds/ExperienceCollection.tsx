import { ExperienceCard } from '@/components/experience/ExperienceCard'
import { CardRail } from '@/components/ds/CardRail'
import { EcotoneTextLink } from '@/components/ds/EcotoneTextLink'
import type { ExperienceCardData } from '@/lib/experienceCardData'

import './ds.css'

export function ExperienceCollection({
  headline,
  groups,
}: {
  headline?: string
  groups: { title: string; lede?: string; href?: string; linkLabel?: string; cards: ExperienceCardData[] }[]
}) {
  return (
    <section className="ds-collection">
      {headline ? <h2 className="ds-collection__headline">{headline}</h2> : null}
      {groups.map((group) => (
        <div key={group.title} className="ds-collection__group">
          <div className="ds-collection__heading">
            <h2 className="ds-collection__title">{group.title}</h2>
            {group.href ? (
              <EcotoneTextLink href={group.href}>{group.linkLabel ?? 'Explore'}</EcotoneTextLink>
            ) : group.lede ? (
              <p className="ds-collection__lede">{group.lede}</p>
            ) : null}
          </div>
          <CardRail label={group.title} bleed>
            {group.cards.map((card) => (
              <ExperienceCard key={card.href + card.title} card={card} layout="rail" />
            ))}
          </CardRail>
        </div>
      ))}
    </section>
  )
}
