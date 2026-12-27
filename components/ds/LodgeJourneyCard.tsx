import Link from 'next/link'

import { IconChevronRightWhite } from '@/components/ds/icons'

import './ds.css'

export type LodgeJourneyCardLayout = 'single' | 'text-first'

export function LodgeJourneyCard({
  href,
  nightRange = 'Nights 1–2 · Overnight stay',
  lodgeName = 'Soqtapata Lodge',
  ecosystem = 'Cloud forest · Camanti',
  description = 'Two nights within the conservation reserve, beside the CIDS research station.',
  actionLabel = 'Explore lodge',
  imageUrl = '/ds/lodge/soqtapata.jpg',
  imageAlt = 'Soqtapata Lodge in the cloud forest',
  layout = 'single',
}: {
  href: string
  nightRange?: string
  lodgeName?: string
  ecosystem?: string
  description?: string
  actionLabel?: string
  imageUrl?: string
  imageAlt?: string
  layout?: LodgeJourneyCardLayout
}) {
  return (
    <Link href={href} className={`ds-lodge-journey ds-lodge-journey--${layout}`}>
      {layout === 'text-first' ? (
        <div className="ds-lodge-journey__copy">
          <p className="ds-lodge-journey__range">{nightRange}</p>
          <h3 className="ds-lodge-journey__name">{lodgeName}</h3>
          <p className="ds-lodge-journey__eco">{ecosystem}</p>
          <p className="ds-lodge-journey__desc">{description}</p>
          <p className="ds-lodge-journey__action-label">{actionLabel}</p>
        </div>
      ) : null}
      <div className="ds-lodge-journey__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={imageAlt} loading="lazy" width={800} height={496} />
        {layout === 'text-first' ? (
          <span className="ds-lodge-journey__icon" aria-hidden="true">
            <IconChevronRightWhite />
          </span>
        ) : null}
      </div>
      {layout === 'single' ? (
        <div className="ds-lodge-journey__copy">
          <p className="ds-lodge-journey__range">{nightRange}</p>
          <h3 className="ds-lodge-journey__name">{lodgeName}</h3>
          <p className="ds-lodge-journey__eco">{ecosystem}</p>
          <p className="ds-lodge-journey__desc">{description}</p>
          <div className="ds-lodge-journey__action">
            <p className="ds-lodge-journey__action-label">{actionLabel}</p>
            <span className="ds-lodge-journey__icon" aria-hidden="true">
              <IconChevronRightWhite />
            </span>
          </div>
        </div>
      ) : null}
    </Link>
  )
}
