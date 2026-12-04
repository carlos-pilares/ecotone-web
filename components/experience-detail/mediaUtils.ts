import type { ExperienceDetailImage, ExperienceDetailMediaLayout } from './types'

/** Shared empty-slot artwork for itinerary media frames. */
export const EXPERIENCE_DETAIL_IMAGE_SLOT = '/experiences/detail-demo/image-slot.svg'

function hasSanityAsset(image: ExperienceDetailImage): boolean {
  const asset = image.image?.asset
  if (!asset) return false
  return Boolean(asset._ref || asset._id || asset.url)
}

/**
 * Placeholder = no public photograph yet.
 * Empty src / slot SVG / missing Sanity asset are authoring placeholders — not real images.
 */
export function isExperienceDetailPlaceholderImage(image: ExperienceDetailImage): boolean {
  if (hasSanityAsset(image)) return false
  if (image.localResponsive?.basePath?.trim()) return false
  const src = (image.src ?? '').trim()
  if (!src) return true
  return (
    src === EXPERIENCE_DETAIL_IMAGE_SLOT ||
    src.endsWith('/image-slot.svg') ||
    src.includes('/detail-demo/image-slot')
  )
}

export function experienceDetailPhotographyBrief(image: ExperienceDetailImage): string | undefined {
  const brief = (image.photographyBrief ?? image.slotLabel ?? '').trim()
  return brief || undefined
}

/** Fallback src for legacy paths / placeholder SVG only — not for EcotoneImage. */
export function experienceDetailImageSrc(image: ExperienceDetailImage): string {
  const src = (image.src ?? '').trim()
  if (!src || isExperienceDetailPlaceholderImage(image)) return EXPERIENCE_DETAIL_IMAGE_SLOT
  return src
}

/** Normalize legacy layout names to the two primary modes (+ single/plus-one). */
export function resolveExperienceDetailMediaLayout(
  layout: ExperienceDetailMediaLayout,
): 'grid' | 'carousel' | 'single' | 'plus-one' {
  if (layout === 'plus-two' || layout === 'grid') return 'grid'
  if (layout === 'carousel') return 'carousel'
  if (layout === 'plus-one') return 'plus-one'
  return 'single'
}
