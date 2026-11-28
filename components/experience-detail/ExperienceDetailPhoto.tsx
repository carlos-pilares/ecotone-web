import { EcotoneImage } from '@/components/media/EcotoneImage'
import type { EcotoneImageRole } from '@/lib/ecotoneImage'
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

/**
 * Detail-page photograph: EcotoneImage for real Sanity assets; slot SVG for empties.
 * Placeholder SVGs never enter the Sanity responsive pipeline.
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
  const isPlaceholder = isExperienceDetailPlaceholderImage(image)

  if (isPlaceholder) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={EXPERIENCE_DETAIL_IMAGE_SLOT}
        alt=""
        className={className}
        loading={loading}
        decoding="async"
        aria-hidden
      />
    )
  }

  return (
    <EcotoneImage
      image={image.image}
      fallbackUrl={image.src}
      masterWidth={image.masterWidth}
      masterHeight={image.masterHeight}
      role={role}
      sizes={sizes}
      alt={decorative ? '' : image.alt}
      className={className}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
    />
  )
}

export function experienceDetailPhotoBrief(image: ExperienceDetailImage): string | undefined {
  if (!isExperienceDetailPlaceholderImage(image)) return undefined
  return experienceDetailPhotographyBrief(image)
}
