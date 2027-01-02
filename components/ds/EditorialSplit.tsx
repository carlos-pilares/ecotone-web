import type { ReactNode } from 'react'

import { ArtDirectedImage } from '@/components/ds/ArtDirectedImage'
import { EcotoneTextLink } from '@/components/ds/EcotoneTextLink'
import { EcotoneButtonLink } from '@/components/ui/EcotoneButton'
import { V2Picture } from '@/lib/v2/picture'

import './ds.css'

export type EditorialSplitImage = {
  src: string
  alt: string
  imageBase?: string
}

export function EditorialSplit({
  eyebrow,
  headline,
  accentLead,
  body,
  imageUrl,
  imageAlt,
  imageBase,
  gallery,
  features,
  buttonLabel,
  buttonHref,
  linkLabel,
  linkHref,
  media = 'end',
  surface = 'light',
  content = 'photo',
}: {
  eyebrow?: string
  headline: string
  accentLead?: string
  body: string
  imageUrl?: string
  imageAlt?: string
  imageBase?: string
  gallery?: {
    primary: EditorialSplitImage
    support: [EditorialSplitImage, EditorialSplitImage]
  }
  features?: ReactNode
  buttonLabel?: string
  buttonHref?: string
  linkLabel?: string
  linkHref?: string
  media?: 'start' | 'end'
  surface?: 'light' | 'cream' | 'dark'
  content?: 'photo' | 'gallery'
}) {
  const isGallery = content === 'gallery' && gallery

  return (
    <section
      className={[
        'ds-split',
        `ds-split--${surface}`,
        `ds-split--media-${media}`,
        isGallery ? 'ds-split--gallery' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="ds-split__copy">
        {eyebrow ? <p className="ds-eyebrow">{eyebrow}</p> : null}
        {accentLead ? <p className="ds-split__headline-accent">{accentLead}</p> : null}
        <h2 className="ds-split__headline">{headline}</h2>
        <p className="ds-split__body">{body}</p>
        {features ? <div className="ds-split__features">{features}</div> : null}
        {buttonLabel || linkLabel ? (
          <div className="ds-split__actions">
            {buttonLabel && buttonHref ? <EcotoneButtonLink href={buttonHref}>{buttonLabel}</EcotoneButtonLink> : null}
            {linkLabel && linkHref ? (
              <EcotoneTextLink href={linkHref} intent="contextual" surface={surface === 'dark' ? 'dark' : 'light'}>
                {linkLabel}
              </EcotoneTextLink>
            ) : null}
          </div>
        ) : null}
      </div>
      {isGallery ? (
        <div className="ds-split__gallery">
          <figure className="ds-split__gallery-primary">
            {gallery.primary.imageBase ? (
              <V2Picture base={gallery.primary.imageBase} alt={gallery.primary.alt} width={435} height={544} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={gallery.primary.src} alt={gallery.primary.alt} width={435} height={544} />
            )}
          </figure>
          <div className="ds-split__gallery-support">
            {gallery.support.map((image) => (
              <figure key={image.imageBase ?? image.src}>
                {image.imageBase ? (
                  <V2Picture base={image.imageBase} alt={image.alt} width={229} height={264} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={image.src} alt={image.alt} width={229} height={264} />
                )}
              </figure>
            ))}
          </div>
        </div>
      ) : (imageUrl || imageBase) && imageAlt ? (
        <ArtDirectedImage src={imageUrl ?? ''} alt={imageAlt} imageBase={imageBase} />
      ) : null}
    </section>
  )
}
