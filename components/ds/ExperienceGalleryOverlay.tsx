'use client'

import { useEffect, useId, useRef, useState } from 'react'

import {
  IconChevronLeftDark,
  IconChevronRightDark,
} from '@/components/ds/icons'
import { EcotoneIconButton } from '@/components/ui/EcotoneIconButton'
import { V2Picture } from '@/lib/v2/picture'

import './ds.css'

export type ExperienceGalleryPhoto = {
  imageBase?: string
  src?: string
  alt: string
  caption?: string
}

export function ExperienceGalleryOverlay({
  open,
  title,
  photos,
  startIndex = 0,
  onClose,
}: {
  open: boolean
  title: string
  photos: ExperienceGalleryPhoto[]
  startIndex?: number
  onClose: () => void
}) {
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const touchX = useRef<number | null>(null)
  const [index, setIndex] = useState(startIndex)
  const total = photos.length
  const photo = photos[index]
  const showNav = total > 1

  useEffect(() => {
    if (!open) return
    setIndex(Math.min(Math.max(startIndex, 0), Math.max(total - 1, 0)))
  }, [open, startIndex, total])

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.body.classList.add('ds-gallery-open')
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') setIndex((value) => (total ? (value + 1) % total : 0))
      if (event.key === 'ArrowLeft') setIndex((value) => (total ? (value - 1 + total) % total : 0))
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      document.body.classList.remove('ds-gallery-open')
      previous?.focus()
    }
  }, [onClose, open, total])

  if (!open || !photo) return null

  const go = (direction: -1 | 1) => {
    if (!total) return
    setIndex((value) => (value + direction + total) % total)
  }

  const counter = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`

  return (
    <div className="ds-gallery" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div className="ds-gallery__header">
        <p id={titleId} className="ds-gallery__title">
          {title}
        </p>
        <button ref={closeRef} type="button" className="ds-gallery__close" aria-label="Close gallery" onClick={onClose}>
          ×
        </button>
      </div>

      <div
        className="ds-gallery__stage"
        onTouchStart={(event) => {
          touchX.current = event.changedTouches[0]?.clientX ?? null
        }}
        onTouchEnd={(event) => {
          const start = touchX.current
          const end = event.changedTouches[0]?.clientX
          touchX.current = null
          if (start == null || end == null || !showNav) return
          const delta = end - start
          if (Math.abs(delta) < 40) return
          go(delta < 0 ? 1 : -1)
        }}
      >
        {photo.imageBase ? (
          <V2Picture base={photo.imageBase} alt={photo.alt} className="ds-gallery__image" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="ds-gallery__image" src={photo.src} alt={photo.alt} />
        )}
      </div>

      <div className="ds-gallery__footer">
        {showNav ? (
          <div className="ds-gallery__nav ds-gallery__nav--mobile">
            <EcotoneIconButton surface="on-cream" aria-label="Previous" onClick={() => go(-1)} icon={<IconChevronLeftDark />} />
            <EcotoneIconButton surface="on-cream" aria-label="Next" onClick={() => go(1)} icon={<IconChevronRightDark />} />
          </div>
        ) : null}
        <div className="ds-gallery__caption">
          <p>{photo.caption ?? photo.alt}</p>
          <div className="ds-gallery__meta">
            <p>{counter}</p>
            {showNav ? (
              <div className="ds-gallery__nav ds-gallery__nav--desktop">
                <EcotoneIconButton surface="on-cream" aria-label="Previous" onClick={() => go(-1)} icon={<IconChevronLeftDark />} />
                <EcotoneIconButton surface="on-cream" aria-label="Next" onClick={() => go(1)} icon={<IconChevronRightDark />} />
              </div>
            ) : null}
          </div>
        </div>
        <div className="ds-gallery__thumbs" role="tablist" aria-label="Gallery photographs">
          {photos.map((item, itemIndex) => (
            <button
              key={`${item.imageBase ?? item.src}-${itemIndex}`}
              type="button"
              role="tab"
              aria-selected={itemIndex === index}
              aria-label={item.alt}
              className={itemIndex === index ? 'ds-gallery__thumb is-active' : 'ds-gallery__thumb'}
              onClick={() => setIndex(itemIndex)}
            >
              {item.imageBase ? (
                <V2Picture base={item.imageBase} alt="" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.src} alt="" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
