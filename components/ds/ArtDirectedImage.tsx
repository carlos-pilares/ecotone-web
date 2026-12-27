import './ds.css'

export function ArtDirectedImage({
  src,
  alt,
  caption,
  ratio = '5:4',
}: {
  src: string
  alt: string
  caption?: string
  ratio?: '5:4' | '4:3'
}) {
  const is43 = ratio === '4:3'
  return (
    <figure className={`ds-art-image ds-art-image--${is43 ? '4-3' : '5-4'}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" width={is43 ? 350 : 680} height={is43 ? 263 : 544} />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  )
}
