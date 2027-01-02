'use client'

import { useEffect, useState } from 'react'

import { CardRail } from '@/components/ds/CardRail'
import { JourneyCard } from '@/components/ds/JourneyCard'

import './ds.css'

export type LodgeAccommodationCard = {
  imageUrl: string
  imageAlt: string
  imageBase?: string
  images?: { src: string; alt: string }[]
  eyebrow: string
  title: string
  description: string
}

const DEFAULT_CARDS: LodgeAccommodationCard[] = [
  {
    imageUrl: '/ds/lodge/rooms/cottage.jpg',
    imageAlt: 'Private cottage at Soqtapata Lodge',
    images: [
      { src: '/ds/lodge/rooms/cottage.jpg', alt: 'Private cottage at Soqtapata Lodge' },
      { src: '/ds/lodge/soqtapata.jpg', alt: 'Soqtapata Lodge grounds' },
      { src: '/ds/lodge/facilities/terrace.jpg', alt: 'Terrace at Soqtapata Lodge' },
    ],
    eyebrow: '1 cottage · Up to 2 guests',
    title: 'Private Cottage',
    description: 'Private bath · Hot shower · Queen bed',
  },
  {
    imageUrl: '/ds/lodge/rooms/double.jpg',
    imageAlt: 'Double room at Soqtapata Lodge',
    images: [
      { src: '/ds/lodge/rooms/double.jpg', alt: 'Double room at Soqtapata Lodge' },
      { src: '/ds/lodge/facilities/library.jpg', alt: 'Lodge library' },
      { src: '/ds/lodge/arrival.jpg', alt: 'Arrival at Soqtapata Lodge' },
    ],
    eyebrow: '6 rooms · Up to 2 guests',
    title: 'Double Room',
    description: 'Private room · Shared bathroom · Hot shower',
  },
]

export function LodgeAccommodation({
  eyebrow = 'WHERE YOU’LL SLEEP',
  headline = 'Accommodation options',
  body = '7 rooms total — 1 private cottage and 6 double rooms. All meals, guides, and transport included in every experience.',
  note = 'Cottage subject to availability; book early. Max 2 guests per room.',
  cards = DEFAULT_CARDS,
  onOpenGallery,
}: {
  eyebrow?: string
  headline?: string
  body?: string
  note?: string
  cards?: LodgeAccommodationCard[]
  onOpenGallery?: (title: string) => void
}) {
  const [compact, setCompact] = useState(false)
  const [intermediate, setIntermediate] = useState(false)
  const count = cards.length
  const layout = count <= 1 ? 'single' : count === 2 ? 'pair' : count === 3 ? 'triple' : 'rail'
  const useRail = count >= 4 || (count === 3 && intermediate && !compact)

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 767px)')
    const narrowDesktop = window.matchMedia('(min-width: 768px) and (max-width: 1199px)')
    const update = () => {
      setCompact(mobile.matches)
      setIntermediate(narrowDesktop.matches)
    }
    update()
    mobile.addEventListener('change', update)
    narrowDesktop.addEventListener('change', update)
    return () => {
      mobile.removeEventListener('change', update)
      narrowDesktop.removeEventListener('change', update)
    }
  }, [])

  const cardNodes = cards.map((card) => (
    <JourneyCard
      key={card.title}
      imageUrl={card.imageUrl}
      imageAlt={card.imageAlt}
      imageBase={card.imageBase}
      images={card.images}
      eyebrow={card.eyebrow}
      title={card.title}
      description={card.description}
      density={compact ? 'compact' : 'extended'}
      layout={layout === 'single' && !compact ? 'horizontal' : 'stack'}
      onReveal={onOpenGallery ? () => onOpenGallery(card.title) : undefined}
    />
  ))

  return (
    <section className="ds-section ds-lodge-accommodation">
      <div className="ds-section__inner">
        <p className="ds-eyebrow">{eyebrow}</p>
        <h2 className="ds-h2">{headline}</h2>
        <p className="ds-body">{body}</p>
        {useRail ? (
          <CardRail label={headline}>{cardNodes}</CardRail>
        ) : (
          <div className={`ds-lodge-accommodation__cards ds-lodge-accommodation__cards--${layout}`}>{cardNodes}</div>
        )}
        <p className="ds-lodge-accommodation__note">{note}</p>
      </div>
    </section>
  )
}
