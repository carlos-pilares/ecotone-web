'use client'

import { useId, useState } from 'react'
import type { ExperienceDetailGlanceItem } from './types'

/**
 * Compact accordion programme index for At a glance.
 * Links jump to existing section / activity anchors.
 */
export function ExperienceAtAGlanceIndex({ items }: { items: ExperienceDetailGlanceItem[] }) {
  const baseId = useId()
  // Overview expanded by default when present (WeTravel At a glance behaviour).
  const defaultOpen =
    items.find((item) => item.id === 'glance-overview')?.id ??
    items.find((item) => item.children?.length)?.id ??
    null
  const [openId, setOpenId] = useState<string | null>(defaultOpen)

  return (
    <div className="xed-glance">
      <header className="xed-glance-head">
        <h3 className="xed-glance-title">At a glance</h3>
      </header>

      <ul className="xed-glance-list" role="list">
        {items.map((item) => {
          const hasChildren = Boolean(item.children?.length)
          const isOpen = openId === item.id
          const panelId = `${baseId}-${item.id}-panel`
          const buttonId = `${baseId}-${item.id}-button`

          return (
            <li key={item.id} className={`xed-glance-item${isOpen ? ' is-open' : ''}`}>
              <div className="xed-glance-row">
                {hasChildren ? (
                  <button
                    id={buttonId}
                    type="button"
                    className="xed-glance-toggle"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                  >
                    <span className="xed-glance-toggle-label">{item.title}</span>
                    <span className="xed-glance-chevron" aria-hidden>
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                ) : (
                  <a href={item.href} className="xed-glance-link">
                    {item.title}
                  </a>
                )}
                {hasChildren ? (
                  <a href={item.href} className="xed-glance-section-link">
                    Open
                  </a>
                ) : null}
              </div>

              {hasChildren ? (
                <ul
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="xed-glance-children"
                  hidden={!isOpen}
                >
                  {item.children!.map((child) => (
                    <li key={child.id}>
                      <a href={child.href} className="xed-glance-child-link">
                        {child.title}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
