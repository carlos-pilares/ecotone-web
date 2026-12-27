'use client'

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
} from 'react'
import type { ExperienceDetailImage, ExperienceDetailMedia } from './types'
import { ExperienceDetailPhoto, experienceDetailPhotoBrief } from './ExperienceDetailPhoto'
import {
  DETAIL_SIZES_MEDIA_FULL,
  DETAIL_SIZES_MEDIA_HALF,
} from './detailImageSizes'
import {
  isExperienceDetailPlaceholderImage,
  resolveExperienceDetailMediaLayout,
} from './mediaUtils'
import { IconChevronLeftWhite, IconChevronRightWhite } from '@/components/ds/icons'
import { EcotoneIconButton } from '@/components/ui/EcotoneIconButton'

const CAROUSEL_MAX = 8

function MediaFrame({
  image,
  className,
  loading = 'lazy',
  sizes = DETAIL_SIZES_MEDIA_FULL,
}: {
  image: ExperienceDetailImage
  className: string
  loading?: 'eager' | 'lazy'
  sizes?: string
}) {
  const isPlaceholder = isExperienceDetailPlaceholderImage(image)
  const brief = experienceDetailPhotoBrief(image)

  return (
    <figure className={`${className}${isPlaceholder ? ' xed-media-frame--placeholder' : ''}`}>
      <ExperienceDetailPhoto
        image={image}
        role="editorial"
        sizes={sizes}
        loading={loading}
      />
      {brief ? <figcaption className="xed-media-slot-label">{brief}</figcaption> : null}
    </figure>
  )
}

export function MediaCarousel({
  images,
  controls = 'production',
}: {
  images: ExperienceDetailImage[]
  controls?: 'production' | 'ds'
}) {
  const slides = images.slice(0, CAROUSEL_MAX)
  const count = slides.length
  const [index, setIndex] = useState(0)
  /**
   * Mount every slide up front. Lazy neighbour hydration previously left
   * slides 2+ empty for users who navigate before the effect ran, and
   * production QA requires every slide to paint on first next/prev click.
   */
  const [hydrated, setHydrated] = useState(() => new Set(slides.map((_, i) => i)))
  const touchStartX = useRef<number | null>(null)
  const labelId = useId()
  const multi = count > 1

  const go = useCallback(
    (nextIndex: number) => {
      if (count <= 1) return
      setIndex(((nextIndex % count) + count) % count)
    },
    [count],
  )

  const goPrev = useCallback(() => go(index - 1), [go, index])
  const goNext = useCallback(() => go(index + 1), [go, index])

  useEffect(() => {
    if (index >= count) setIndex(0)
  }, [count, index])

  useEffect(() => {
    setHydrated(new Set(Array.from({ length: count }, (_, i) => i)))
  }, [count])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!multi) return
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goPrev()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      goNext()
    }
  }

  const onTouchStart = (event: TouchEvent) => {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null
  }

  const onTouchEnd = (event: TouchEvent) => {
    if (touchStartX.current == null || !multi) return
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current
    const delta = endX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(delta) < 40) return
    if (delta > 0) goPrev()
    else goNext()
  }

  if (count === 0) {
    return (
      <MediaFrame
        image={{ alt: 'Image slot', photographyBrief: 'Photography brief pending' }}
        className="xed-media-dominant xed-media-carousel-frame"
      />
    )
  }

  const active = slides[index] ?? slides[0]

  return (
    <div
      className="xed-media-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-labelledby={labelId}
      tabIndex={multi ? 0 : undefined}
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <p id={labelId} className="xed-sr-only">
        Itinerary photos{multi ? `, ${count} images` : ''}
      </p>

      <div className="xed-media-carousel-viewport">
        {slides.map((image, i) => {
          const isActive = i === index
          const isPlaceholder = isExperienceDetailPlaceholderImage(image)
          const brief = isActive ? experienceDetailPhotoBrief(image) : undefined
          const shouldRenderPhoto = hydrated.has(i)
          return (
            <figure
              key={`${image.src ?? 'slot'}-${image.alt}-${i}`}
              className={`xed-media-carousel-slide${isActive ? ' is-active' : ''}${
                isPlaceholder ? ' xed-media-frame--placeholder' : ''
              }`}
              aria-hidden={!isActive}
            >
              {shouldRenderPhoto ? (
                <ExperienceDetailPhoto
                  image={image}
                  role="editorial"
                  sizes={DETAIL_SIZES_MEDIA_FULL}
                  loading="eager"
                />
              ) : null}
              {isActive && brief ? (
                <figcaption className="xed-media-slot-label">{brief}</figcaption>
              ) : null}
            </figure>
          )
        })}
      </div>

      {multi ? (
        <>
          {controls === 'ds' ? (
            <>
              <EcotoneIconButton
                className="ds-media-carousel-nav ds-media-carousel-nav--prev"
                surface="clear-dark"
                onClick={goPrev}
                aria-label="Previous image"
                icon={<IconChevronLeftWhite />}
              />
              <EcotoneIconButton
                className="ds-media-carousel-nav ds-media-carousel-nav--next"
                surface="clear-dark"
                onClick={goNext}
                aria-label="Next image"
                icon={<IconChevronRightWhite />}
              />
            </>
          ) : (
            <>
              <button
                type="button"
                className="xed-media-carousel-nav xed-media-carousel-nav--prev"
                onClick={goPrev}
                aria-label="Previous image"
              >
                <span aria-hidden="true">‹</span>
              </button>
              <button
                type="button"
                className="xed-media-carousel-nav xed-media-carousel-nav--next"
                onClick={goNext}
                aria-label="Next image"
              >
                <span aria-hidden="true">›</span>
              </button>
            </>
          )}

          <div className="xed-media-carousel-meta" aria-live="polite">
            <div className="xed-media-carousel-dots" role="tablist" aria-label="Choose image">
              {slides.map((image, i) => (
                <button
                  key={`dot-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Show image ${i + 1} of ${count}${image.alt ? `: ${image.alt}` : ''}`}
                  className={`xed-media-carousel-dot${i === index ? ' is-active' : ''}`}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
            <p className="xed-media-carousel-count">
              {index + 1} / {count}
            </p>
          </div>
        </>
      ) : null}

      {!isExperienceDetailPlaceholderImage(active) ? (
        <p className="xed-sr-only" aria-live="polite">
          {active.alt}
        </p>
      ) : null}
    </div>
  )
}

/**
 * Grid layout follows authored image count (no invented empty slots):
 * 0 → single placeholder · 1 → one large · 2 → equal pair · 3 → large + 2 supporting
 */
function MediaGrid({ images }: { images: ExperienceDetailImage[] }) {
  const count = images.length

  if (count === 0) {
    return (
      <div className="xed-media xed-media--grid xed-media--grid-empty">
        <MediaFrame
          image={{ alt: 'Image slot', photographyBrief: 'Photography brief pending' }}
          className="xed-media-dominant"
          sizes={DETAIL_SIZES_MEDIA_FULL}
        />
      </div>
    )
  }

  if (count === 1) {
    return (
      <div className="xed-media xed-media--grid xed-media--grid-single">
        <MediaFrame image={images[0]} className="xed-media-dominant" sizes={DETAIL_SIZES_MEDIA_FULL} />
      </div>
    )
  }

  if (count === 2) {
    return (
      <div className="xed-media xed-media--grid xed-media--grid-duo">
        {images.map((img, i) => (
          <MediaFrame
            key={`${img.src ?? 'slot'}-${img.alt}-${i}`}
            image={img}
            className="xed-media-duo-item"
            sizes={DETAIL_SIZES_MEDIA_HALF}
          />
        ))}
      </div>
    )
  }

  const [dominant, supportA, supportB] = images
  return (
    <div className="xed-media xed-media--grid xed-media--grid-trio">
      <MediaFrame image={dominant} className="xed-media-dominant" sizes={DETAIL_SIZES_MEDIA_FULL} />
      <div className="xed-media-support xed-media-support--pair">
        <MediaFrame
          key={`${supportA.src ?? 'slot'}-${supportA.alt}-0`}
          image={supportA}
          className="xed-media-support-item"
          sizes={DETAIL_SIZES_MEDIA_HALF}
        />
        <MediaFrame
          key={`${supportB.src ?? 'slot'}-${supportB.alt}-1`}
          image={supportB}
          className="xed-media-support-item"
          sizes={DETAIL_SIZES_MEDIA_HALF}
        />
      </div>
    </div>
  )
}

/**
 * Itinerary media: single / adaptive grid / carousel.
 * Photography briefs appear only on empty slots — never over/under a real image.
 * Grid never invents slots beyond the CMS images array (capped at 3).
 */
export function ExperienceMedia({ media }: { media: ExperienceDetailMedia }) {
  const layout = resolveExperienceDetailMediaLayout(media.layout)
  const images = media.images.slice(0, layout === 'carousel' ? CAROUSEL_MAX : 3)

  if (layout === 'carousel') {
    return (
      <div className="xed-media xed-media--carousel">
        <MediaCarousel images={images} />
      </div>
    )
  }

  if (layout === 'grid') {
    return <MediaGrid images={images} />
  }

  if (images.length === 0) return null

  const [dominant, ...rest] = images
  const support = rest.slice(0, 2)

  if (layout === 'plus-one' && support[0]) {
    return (
      <div className="xed-media">
        <MediaFrame image={dominant} className="xed-media-dominant" sizes={DETAIL_SIZES_MEDIA_FULL} />
        <MediaFrame
          image={support[0]}
          className="xed-media-support xed-media-support--single"
          sizes={DETAIL_SIZES_MEDIA_FULL}
        />
      </div>
    )
  }

  return (
    <div className="xed-media">
      <MediaFrame image={dominant} className="xed-media-dominant" sizes={DETAIL_SIZES_MEDIA_FULL} />
    </div>
  )
}
