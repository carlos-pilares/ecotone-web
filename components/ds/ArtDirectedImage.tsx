import { V2Picture } from '@/lib/v2/picture'

import './ds.css'

export function ArtDirectedImage({
  src,
  alt,
  caption,
  ratio = '5:4',
  imageBase,
}: {
  src: string
  alt: string
  caption?: string
  ratio?: '5:4' | '4:3'
  imageBase?: string
}) {
  const is43 = ratio === '4:3'
  const width = is43 ? 350 : 680
  const height = is43 ? 263 : 544
  return (
    <figure className={`ds-art-image ds-art-image--${is43 ? '4-3' : '5-4'}`}>
      {imageBase ? (
        <V2Picture base={imageBase} alt={alt} width={width} height={height} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" width={width} height={height} />
      )}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  )
}
