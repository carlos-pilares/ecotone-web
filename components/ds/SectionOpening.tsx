import type { ReactNode } from 'react'

import './ds.css'

export type SectionOpeningLayout = 'stack' | 'centred' | 'split'
export type SectionOpeningSurface = 'light' | 'cream' | 'dark'

export function SectionOpening({
  eyebrow,
  headline,
  lede,
  accentLead,
  layout = 'stack',
  surface = 'light',
}: {
  eyebrow?: string
  headline: ReactNode
  lede?: string
  accentLead?: string
  layout?: SectionOpeningLayout
  surface?: SectionOpeningSurface
}) {
  return (
    <div className={`ds-opening ds-opening--${layout} ds-opening--${surface}`}>
      <div className="ds-opening__copy">
        {eyebrow ? <p className="ds-eyebrow">{eyebrow}</p> : null}
        {accentLead && surface === 'dark' ? <p className="ds-opening__accent">{accentLead}</p> : null}
        <h2 className="ds-h2">{headline}</h2>
        {lede && layout !== 'split' ? <p className="ds-body">{lede}</p> : null}
      </div>
      {lede && layout === 'split' ? <p className="ds-body ds-opening__lede">{lede}</p> : null}
    </div>
  )
}
