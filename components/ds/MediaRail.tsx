'use client'

import { useRef, type ReactNode } from 'react'

import { CardRail } from '@/components/ds/CardRail'
import { V2Picture } from '@/lib/v2/picture'

import './ds.css'

export type MediaRailItem = {
  title: string
  body: string
  imageUrl: string
  imageAlt: string
  imageBase?: string
}

function MediaCard({
  item,
  onOpen,
}: {
  item: MediaRailItem
  onOpen?: (item: MediaRailItem) => void
}) {
  const pointerStart = useRef<{ x: number; y: number } | null>(null)
  const media = (
    <div className="ds-media-card__media">
      {item.imageBase ? (
        <V2Picture base={item.imageBase} alt={item.imageAlt} width={768} height={512} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.imageUrl} alt={item.imageAlt} loading="lazy" width={768} height={512} />
      )}
    </div>
  )

  return (
    <article className="ds-media-card">
      {onOpen ? (
        <button
          type="button"
          className="ds-media-card__open"
          aria-label={`View ${item.imageAlt}`}
          onPointerDown={(event) => {
            pointerStart.current = { x: event.clientX, y: event.clientY }
          }}
          onPointerCancel={() => {
            pointerStart.current = null
          }}
          onClick={(event) => {
            const origin = pointerStart.current
            pointerStart.current = null
            if (origin && (Math.abs(event.clientX - origin.x) > 8 || Math.abs(event.clientY - origin.y) > 8)) return
            onOpen(item)
          }}
        >
          {media}
        </button>
      ) : (
        media
      )}
      <p className="ds-media-card__caption">
        <strong>{item.title}</strong> {item.body}
      </p>
    </article>
  )
}

export function MediaRail({
  items,
  label = 'Research projects',
  size = 'standard',
  footerStart,
  onItemClick,
}: {
  items: MediaRailItem[]
  label?: string
  size?: 'standard' | 'lodge'
  footerStart?: ReactNode
  onItemClick?: (item: MediaRailItem) => void
}) {
  return (
    <div className={`ds-media-rail ds-media-rail--${size}`}>
      <CardRail label={label} bleed gap="publication" footerStart={footerStart}>
        {items.map((item) => (
          <MediaCard key={item.title} item={item} onOpen={onItemClick} />
        ))}
      </CardRail>
    </div>
  )
}
