import type { ReactNode } from 'react'

import './ds.css'

export type GlassTone = 'light' | 'dark'
export type GlassMaterial =
  | 'translucent'
  | 'solid'
  | 'navigation'
  | 'navigation-floating'
  | 'navigation-expanded'

export function Glass({
  tone = 'light',
  material = 'translucent',
  className,
  children,
}: {
  tone?: GlassTone
  material?: GlassMaterial
  className?: string
  children?: ReactNode
}) {
  return (
    <div
      className={[
        'ds-glass',
        `ds-glass--${tone}`,
        `ds-glass--${material}`,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  )
}
