import type { ReactNode } from 'react'

import { Divider } from '@/components/ds/Divider'

import './ds.css'

export type FeatureItemLayout = 'grid' | 'list' | 'step'
export type FeatureItemLeading = 'icon' | 'number' | 'none'
export type FeatureItemSurface = 'light' | 'dark'

function defaultIcon(layout: FeatureItemLayout, surface: FeatureItemSurface) {
  const size = layout === 'grid' ? 40 : 32
  const src =
    layout === 'grid'
      ? surface === 'dark'
        ? '/ds/icons/leaf-feature-40-dark.svg'
        : '/ds/icons/leaf-feature-40.svg'
      : surface === 'dark'
        ? '/ds/icons/leaf-feature-32-dark.svg'
        : '/ds/icons/leaf-feature-32.svg'
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" width={size} height={size} />
  )
}

export function FeatureItem({
  title,
  body,
  layout = 'grid',
  leading = 'icon',
  surface = 'light',
  number = '01',
  icon,
  showDivider = true,
}: {
  title: string
  body: string
  layout?: FeatureItemLayout
  leading?: FeatureItemLeading
  surface?: FeatureItemSurface
  number?: string
  icon?: ReactNode
  showDivider?: boolean
}) {
  const copy = (
    <div className="ds-feature-item__copy">
      <p className="ds-feature-item__title">{title}</p>
      <p className="ds-feature-item__body">{body}</p>
    </div>
  )

  return (
    <article
      className={[
        'ds-feature-item',
        `ds-feature-item--${layout}`,
        `ds-feature-item--${leading}`,
        `ds-feature-item--${surface}`,
      ].join(' ')}
    >
      {leading === 'icon' ? <div className="ds-feature-item__icon">{icon ?? defaultIcon(layout, surface)}</div> : null}
      {leading === 'number' ? <p className="ds-feature-item__number">{number}</p> : null}
      {layout === 'grid' ? (
        <>
          <p className="ds-feature-item__title">{title}</p>
          {showDivider ? (
            <div className="ds-feature-item__rule">
              <Divider surface={surface} />
            </div>
          ) : null}
          <p className="ds-feature-item__body">{body}</p>
        </>
      ) : (
        copy
      )}
    </article>
  )
}
