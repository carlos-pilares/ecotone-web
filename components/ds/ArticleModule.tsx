import type { ReactNode } from 'react'

import { ArticleCard } from '@/components/ds/ArticleCard'
import { ConversionBanner } from '@/components/ds/ConversionBanner'
import { EditorialSplit } from '@/components/ds/EditorialSplit'
import { EcotoneTextLink } from '@/components/ds/EcotoneTextLink'
import { ExperienceCard } from '@/components/experience/ExperienceCard'
import { DS_EXPERIENCE_CARDS } from '@/lib/ds/fixtures'
import { DS_ROUTES } from '@/lib/ds/routes'

import './ds.css'

export type ArticleModuleKind =
  | 'rich-text'
  | 'image-landscape'
  | 'image-portrait'
  | 'video'
  | 'gallery'
  | 'pull-quote'
  | 'data-highlight'
  | 'table'
  | 'references'
  | 'related-experience'
  | 'related-lodge'
  | 'editorial-split'
  | 'conversion-banner'

function Caption({ children }: { children: ReactNode }) {
  return <p className="ds-article-module__caption">{children}</p>
}

export function ArticleModule({
  kind,
  imageUrl,
  imageAlt,
}: {
  kind: ArticleModuleKind
  imageUrl?: string
  imageAlt?: string
}) {
  if (kind === 'rich-text') {
    return (
      <div className="ds-article-module ds-article-module--rich">
        <h2>What is regenerative ecotourism?</h2>
        <p>
          Regenerative ecotourism goes beyond sustainability. It not only minimises negative impact — it actively
          restores and improves the environment and communities involved.
        </p>
        <ul>
          <li>Supports local economies and culture.</li>
          <li>Protects endangered species and ecosystems.</li>
          <li>Promotes deep learning and connection with nature.</li>
        </ul>
      </div>
    )
  }

  if (kind === 'image-landscape' || kind === 'image-portrait') {
    return (
      <figure className={`ds-article-module ds-article-module--${kind}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl ?? (kind === 'image-portrait' ? '/ds/article/portrait.jpg' : '/ds/article/landscape.jpg')} alt={imageAlt ?? ''} />
        <Caption>Caption · Location and image credit (optional)</Caption>
      </figure>
    )
  }

  if (kind === 'video') {
    return (
      <div className="ds-article-module ds-article-module--video">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl ?? '/ds/article/cover.jpg'} alt={imageAlt ?? 'Video still'} />
        <button type="button" className="ds-article-module__play" aria-label="Play video">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ds/icons/play.svg" alt="" width={24} height={24} />
        </button>
      </div>
    )
  }

  if (kind === 'gallery') {
    return (
      <div className="ds-article-module ds-article-module--gallery">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl ?? '/ds/experience/immersion.jpg'} alt={imageAlt ?? 'Field research'} />
        <div className="ds-article-module__gallery-meta">
          <span>Field research · illustrative image</span>
          <span>2 / 6</span>
        </div>
      </div>
    )
  }

  if (kind === 'pull-quote') {
    return (
      <blockquote className="ds-article-module ds-article-module--quote">
        <p>“Travel with intention. Leave a legacy.”</p>
        <footer>Ecotone</footer>
      </blockquote>
    )
  }

  if (kind === 'data-highlight') {
    return (
      <div className="ds-article-module ds-article-module--data">
        <p className="ds-article-module__kicker">FIELD DATA</p>
        <p className="ds-article-module__metric">9,618 ha</p>
        <p>Soqtapata conservation concession · area</p>
        <p className="ds-article-module__note">Source and date required for publication.</p>
      </div>
    )
  }

  if (kind === 'table') {
    return (
      <div className="ds-article-module ds-article-module--table">
        <h2>Example research table</h2>
        <table>
          <thead>
            <tr>
              <th>Indicator</th>
              <th>Unit</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Forest area</td>
              <td>ha</td>
              <td>9,618</td>
            </tr>
            <tr>
              <td>Monitoring</td>
              <td>—</td>
              <td>Not reported</td>
            </tr>
          </tbody>
        </table>
        <p className="ds-article-module__note">Illustrative layout · use verified data.</p>
      </div>
    )
  }

  if (kind === 'references') {
    return (
      <div className="ds-article-module ds-article-module--references">
        <h2>References</h2>
        <p>Author · Year · Publication title · Source link</p>
        <EcotoneTextLink href={DS_ROUTES.journal} intent="contextual">
          Learn more
        </EcotoneTextLink>
      </div>
    )
  }

  if (kind === 'related-experience') {
    return (
      <div className="ds-article-module">
        <ExperienceCard card={DS_EXPERIENCE_CARDS[3]} layout="editorial" />
      </div>
    )
  }

  if (kind === 'related-lodge') {
    return (
      <div className="ds-article-module ds-article-module--lodge">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ds/lodge/arrival.jpg" alt="Manu Learning Centre" />
        <h2>Manu Learning Centre</h2>
        <p>Discover the people, places and research behind our journeys.</p>
        <EcotoneTextLink href={DS_ROUTES.lodges.manuLearningCentre} intent="contextual">
          Learn more
        </EcotoneTextLink>
      </div>
    )
  }

  if (kind === 'editorial-split') {
    return (
      <EditorialSplit
        eyebrow="SCIENCE IN THE FIELD"
        headline="Science in the field"
        body="Discover the people, places and research behind our journeys."
        imageUrl="/ds/lodge/arrival.jpg"
        imageAlt="Manu Learning Centre"
        buttonLabel="Explore programme"
        buttonHref={DS_ROUTES.experiencesDetail.conservationSeason}
        linkLabel="Learn more"
        linkHref={DS_ROUTES.about}
      />
    )
  }

  return (
    <div className="ds-article-module ds-article-module--banner">
      <ConversionBanner />
    </div>
  )
}

export function ArticleModuleRelatedCard() {
  return (
    <ArticleCard
      href={DS_ROUTES.journal}
      metadata="Conservation · 5 min read"
      title="Travel, Explore & Learn: Discover regenerative ecotourism in Peru with Ecotone"
      imageUrl="/ds/article/cover.jpg"
      imageAlt="River at dusk"
    />
  )
}
