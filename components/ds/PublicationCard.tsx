import Link from 'next/link'

import { EcotoneTextLinkDecorative } from '@/components/ds/EcotoneTextLink'

import './ds.css'

export function PublicationCard({
  href,
  meta,
  title,
  imageUrl,
  imageAlt,
}: {
  href: string
  meta: string
  title: string
  imageUrl: string
  imageAlt: string
}) {
  return (
    <Link href={href} className="ds-publication-card">
      <div className="ds-publication-card__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={imageAlt} loading="lazy" width={768} height={480} />
      </div>
      <div className="ds-publication-card__body">
        <p className="ds-publication-card__meta">{meta}</p>
        <h3 className="ds-publication-card__title">{title}</h3>
        <EcotoneTextLinkDecorative intent="contextual">Read article</EcotoneTextLinkDecorative>
      </div>
    </Link>
  )
}
