const MOBILE_MEDIA = '(max-width: 767px)'

export function V2Picture({
  base,
  alt,
  className,
  pictureClassName,
  width,
  height,
  loading = 'lazy',
  fetchPriority,
}: {
  base: string
  alt: string
  className?: string
  pictureClassName?: string
  width?: number
  height?: number
  loading?: 'lazy' | 'eager'
  fetchPriority?: 'high' | 'low' | 'auto'
}) {
  return (
    <picture className={pictureClassName}>
      <source media={MOBILE_MEDIA} type="image/avif" srcSet={`${base}/mobile.avif`} />
      <source media={MOBILE_MEDIA} type="image/webp" srcSet={`${base}/mobile.webp`} />
      <source type="image/avif" srcSet={`${base}/desktop.avif`} />
      <source type="image/webp" srcSet={`${base}/desktop.webp`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={className}
        src={`${base}/desktop.webp`}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
      />
    </picture>
  )
}

export function v2DesktopSrc(base: string) {
  return `${base}/desktop.webp`
}
