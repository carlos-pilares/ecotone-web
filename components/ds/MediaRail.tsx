'use client'

import { CardRail } from '@/components/ds/CardRail'

import './ds.css'

export type MediaRailItem = {
  title: string
  body: string
  imageUrl: string
  imageAlt: string
}

export function MediaRail({
  items,
  label = 'Research projects',
  size = 'standard',
}: {
  items: MediaRailItem[]
  label?: string
  size?: 'standard' | 'lodge'
}) {
  return (
    <div className={`ds-media-rail ds-media-rail--${size}`}>
      <CardRail label={label} bleed gap="publication">
        {items.map((item) => (
          <article key={item.title} className="ds-media-card">
            <div className="ds-media-card__media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.imageUrl} alt={item.imageAlt} loading="lazy" width={768} height={512} />
            </div>
            <p className="ds-media-card__caption">
              <strong>{item.title}</strong> {item.body}
            </p>
          </article>
        ))}
      </CardRail>
    </div>
  )
}
