import { ArtDirectedImage } from '@/components/ds/ArtDirectedImage'
import { EcotoneTextLink } from '@/components/ds/EcotoneTextLink'
import { EcotoneButtonLink } from '@/components/ui/EcotoneButton'

import './ds.css'

export function EditorialSplit({
  eyebrow,
  headline,
  body,
  imageUrl,
  imageAlt,
  buttonLabel,
  buttonHref,
  linkLabel,
  linkHref,
  media = 'end',
  surface = 'light',
}: {
  eyebrow?: string
  headline: string
  body: string
  imageUrl: string
  imageAlt: string
  buttonLabel?: string
  buttonHref?: string
  linkLabel?: string
  linkHref?: string
  media?: 'start' | 'end'
  surface?: 'light' | 'cream' | 'dark'
}) {
  return (
    <section className={`ds-split ds-split--${surface} ds-split--media-${media}`}>
      <div className="ds-split__copy">
        {eyebrow ? <p className="ds-eyebrow">{eyebrow}</p> : null}
        <h2 className="ds-split__headline">{headline}</h2>
        <p className="ds-split__body">{body}</p>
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
      <ArtDirectedImage src={imageUrl} alt={imageAlt} />
    </section>
  )
}
