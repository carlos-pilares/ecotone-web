import { ExperienceCard } from '@/components/experience/ExperienceCard'
import { CardRail } from '@/components/ds/CardRail'
import { EcotoneTextLink } from '@/components/ds/EcotoneTextLink'
import type { ExperienceCardData } from '@/lib/experienceCardData'

import './ds.css'

export function ExperienceCollection({
  headline,
  groups,
  layout = 'grouped',
  href,
  linkLabel = 'View all experiences',
  cards = [],
  id,
}: {
  headline?: string
  groups?: { title: string; lede?: string; href?: string; linkLabel?: string; cards: ExperienceCardData[] }[]
  layout?: 'grouped' | 'single'
  href?: string
  linkLabel?: string
  cards?: ExperienceCardData[]
  id?: string
}) {
  if (layout === 'single') {
    return (
      <section id={id} className="ds-collection ds-collection--single">
        <div className="ds-collection__heading">
          <h2 className="ds-collection__title">{headline ?? 'Explore from here'}</h2>
          {href && cards.length ? <EcotoneTextLink href={href}>{linkLabel}</EcotoneTextLink> : null}
        </div>
        {cards.length ? (
          <CardRail label={headline ?? 'Explore from here'} bleed>
            {cards.map((card) => (
              <ExperienceCard key={card.href + card.title} card={card} layout="editorial" />
            ))}
          </CardRail>
        ) : null}
      </section>
    )
  }

  return (
    <section id={id} className="ds-collection">
      {headline ? <h2 className="ds-collection__headline">{headline}</h2> : null}
      {(groups ?? []).map((group) => (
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
              <ExperienceCard key={card.href + card.title} card={card} layout="editorial" />
            ))}
          </CardRail>
        </div>
      ))}
    </section>
  )
}
