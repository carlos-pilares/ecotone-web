'use client'

import { EcotoneImage } from '@/components/media/EcotoneImage'
import type { EcotoneImageRole } from '@/lib/ecotoneImage'
import { useAssetReview } from './AssetReviewContext'
import type { ExperienceDetailImage } from './types'
import {
  EXPERIENCE_DETAIL_IMAGE_SLOT,
  experienceDetailPhotographyBrief,
  isExperienceDetailPlaceholderImage,
} from './mediaUtils'

type ExperienceDetailPhotoProps = {
  image: ExperienceDetailImage
  role: EcotoneImageRole
  /** Layout-accurate sizes; defaults to role config when omitted. */
  sizes?: string
  className?: string
  loading?: 'eager' | 'lazy'
  fetchPriority?: 'high' | 'low' | 'auto'
  /** Decorative panel images may use empty alt. */
  decorative?: boolean
}

function localSrcSet(
  image: ExperienceDetailImage,
  format: 'avif' | 'webp',
): string | null {
  const local = image.localResponsive
  if (!local?.basePath || !local.sizes?.length) return null
  return local.sizes
    .map(({ name, width }) => `${local.basePath}/${name}.${format} ${width}w`)
    .join(', ')
}

/**
 * Detail-page photograph: local AVIF/WebP ladder, Sanity EcotoneImage, or slot SVG.
 */
export function ExperienceDetailPhoto({
  image,
  role,
  sizes,
  className,
  loading = 'lazy',
  fetchPriority,
  decorative = false,
}: ExperienceDetailPhotoProps) {
  const assetReview = useAssetReview()
  const isPlaceholder = isExperienceDetailPlaceholderImage(image)
  const alt = decorative ? '' : image.alt
  const slotLabel =
    assetReview && image.assetSlotId ? (
      <button
        type="button"
        className="xed-asset-review-label"
        title="Copy asset ID"
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          const id = image.assetSlotId
          if (!id) return
          void navigator.clipboard?.writeText(id)
        }}
      >
        {image.assetSlotId}
      </button>
    ) : null

  if (isPlaceholder) {
    return (
      <span className="xed-asset-review-host">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={EXPERIENCE_DETAIL_IMAGE_SLOT}
          alt=""
          className={className}
          loading={loading}
          decoding="async"
          aria-hidden
        />
        {slotLabel}
      </span>
    )
  }

  const avif = localSrcSet(image, 'avif')
  const webp = localSrcSet(image, 'webp')
  if (avif && webp && image.localResponsive) {
    const fallback =
      image.src?.trim() || `${image.localResponsive.basePath}/mobile.webp`
    return (
      <span className="xed-asset-review-host">
        <picture>
          <source type="image/avif" srcSet={avif} sizes={sizes} />
          <source type="image/webp" srcSet={webp} sizes={sizes} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={fallback}
            alt={alt}
            className={className}
            width={image.masterWidth ?? undefined}
            height={image.masterHeight ?? undefined}
            loading={loading}
            decoding="async"
            style={image.objectPosition ? { objectPosition: image.objectPosition } : undefined}
            {...(fetchPriority ? { fetchPriority } : {})}
          />
        </picture>
        {slotLabel}
      </span>
    )
  }

  return (
    <span className="xed-asset-review-host">
      <EcotoneImage
        image={image.image}
        fallbackUrl={image.src}
        masterWidth={image.masterWidth}
        masterHeight={image.masterHeight}
        role={role}
        sizes={sizes}
        alt={alt}
        className={className}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
      />
      {slotLabel}
    </span>
  )
}

export function experienceDetailPhotoBrief(image: ExperienceDetailImage): string | undefined {
  if (!isExperienceDetailPlaceholderImage(image)) return undefined
  return experienceDetailPhotographyBrief(image)
}
