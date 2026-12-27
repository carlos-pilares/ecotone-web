'use client'

import { useState } from 'react'

import { CardRail } from '@/components/ds/CardRail'
import { SectionOpening } from '@/components/ds/SectionOpening'
import { TravellerGuide, type TravellerGuideTopic } from '@/components/ds/TravellerGuide'
import { IconPlus } from '@/components/ds/icons'
import { EcotoneIconButton } from '@/components/ui/EcotoneIconButton'

import './ds.css'

const CARDS: { topic: TravellerGuideTopic; title: string; body: string; icon: string }[] = [
  { topic: 'peru', title: 'Travelling to Peru', body: 'Entry requirements, health and travel insurance.', icon: '/ds/icons/plane.svg' },
  { topic: 'packing', title: 'What to pack', body: 'Your essential packing list for the forest.', icon: '/ds/icons/hiker.svg' },
  { topic: 'cusco', title: 'Getting to Cusco', body: 'Flights, acclimatisation and arrival arrangements.', icon: '/ds/icons/location.svg' },
]

export function BeforeYouGo({ contained = false }: { contained?: boolean }) {
  const [topic, setTopic] = useState<TravellerGuideTopic | null>(null)

  return (
    <section className="ds-section ds-before-you-go">
      <div className="ds-section__inner">
        <SectionOpening
          eyebrow="TRAVELLER GUIDE"
          headline="Before you go."
          lede="Everything you need to prepare for your journey."
        />
        <div className="ds-before-you-go__desktop">
          {CARDS.map((card) => (
            <article key={card.topic} className="ds-guide-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={card.icon} alt="" width={32} height={32} />
              <h3>{card.title}</h3>
              <p>{card.body}</p>
              <EcotoneIconButton
                surface="light"
                aria-label={`Open ${card.title}`}
                onClick={() => setTopic(card.topic)}
                icon={<IconPlus tone="light" size={24} />}
              />
            </article>
          ))}
        </div>
        <div className="ds-before-you-go__mobile">
          <CardRail label="Traveller guide" gap="cards">
            {CARDS.map((card) => (
              <article key={card.topic} className="ds-guide-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={card.icon} alt="" width={32} height={32} />
                <h3>{card.title}</h3>
                <p>{card.body}</p>
                <EcotoneIconButton
                  surface="light"
                  aria-label={`Open ${card.title}`}
                  onClick={() => setTopic(card.topic)}
                  icon={<IconPlus tone="light" size={24} />}
                />
              </article>
            ))}
          </CardRail>
        </div>
      </div>
      {topic ? (
        <TravellerGuide topic={topic} open contained={contained} onClose={() => setTopic(null)} />
      ) : null}
    </section>
  )
}
