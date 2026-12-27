import './ds.css'

export function ArticleHero({
  category = 'CONSERVATION',
  title = 'Travel, Explore & Learn: Discover regenerative ecotourism in Peru with Ecotone',
  metadata = '9 May 2026 · 5 min read · Igor Dueñas & Cheke Merino',
  imageUrl = '/ds/article/cover.jpg',
  imageAlt = 'River at dusk in the forest',
}: {
  category?: string
  title?: string
  metadata?: string
  imageUrl?: string
  imageAlt?: string
}) {
  return (
    <header className="ds-article-hero">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ds-article-hero__image" src={imageUrl} alt={imageAlt} />
      <div className="ds-article-hero__scrim" />
      <div className="ds-article-hero__copy">
        <p className="ds-article-hero__category">{category}</p>
        <h1 className="ds-article-hero__title">{title}</h1>
        <p className="ds-article-hero__meta">{metadata}</p>
      </div>
    </header>
  )
}
