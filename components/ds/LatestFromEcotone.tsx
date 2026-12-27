import { EcotoneTextLink } from '@/components/ds/EcotoneTextLink'
import { PublicationCard } from '@/components/ds/PublicationCard'
import { DS_ROUTES } from '@/lib/ds/routes'

import './ds.css'

export type LatestArticle = {
  href: string
  meta: string
  title: string
  imageUrl: string
  imageAlt: string
}

export function LatestFromEcotone({ articles }: { articles: LatestArticle[] }) {
  return (
    <section className="ds-latest">
      <div className="ds-latest__heading">
        <div>
          <p className="ds-eyebrow">FROM THE FIELD</p>
          <h2 className="ds-latest__title">Latest from Ecotone</h2>
        </div>
        <EcotoneTextLink href={DS_ROUTES.journal} intent="contextual">
          All posts
        </EcotoneTextLink>
      </div>
      <div className="ds-latest__grid">
        {articles.map((article) => (
          <PublicationCard key={article.title} {...article} />
        ))}
      </div>
    </section>
  )
}
