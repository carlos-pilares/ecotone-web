import Link from 'next/link'

import { EcotoneTextLinkDecorative } from '@/components/ds/EcotoneTextLink'

import './ds.css'

export function ArticleCard({
  href,
  metadata,
  title,
  imageUrl,
  imageAlt,
}: {
  href: string
  metadata: string
  title: string
  imageUrl: string
  imageAlt: string
}) {
  return (
    <Link href={href} className="ds-article-card">
      <div className="ds-article-card__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={imageAlt} loading="lazy" width={768} height={480} />
      </div>
      <div className="ds-article-card__body">
        <p className="ds-article-card__meta">{metadata}</p>
        <h3 className="ds-article-card__title">{title}</h3>
        <EcotoneTextLinkDecorative intent="commercial">Read article</EcotoneTextLinkDecorative>
      </div>
    </Link>
  )
}
