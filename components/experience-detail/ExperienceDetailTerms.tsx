'use client'

import { useCallback, useId, useState, type KeyboardEvent } from 'react'

import type { ExperienceDetailTermsPanel } from './types'

/**
 * Full-width terms accordion for Experience Detail.
 * Mirrors ExperienceTermsSoqtapata interaction (collapsed by default) with detail-scoped styles.
 */
export function ExperienceDetailTermsSection({
  id,
  data,
}: {
  id: string
  data: ExperienceDetailTermsPanel
}) {
  const [openId, setOpenId] = useState<string | null>(null)
  const baseId = useId()

  const toggle = useCallback((itemId: string) => {
    setOpenId((prev) => (prev === itemId ? null : itemId))
  }, [])

  return (
    <section
      className="xed-day xed-practical xed-terms"
      id={id}
      data-xed-day={id}
      aria-labelledby={`${id}-heading`}
    >
      <div className="experience-detail-shell xed-practical-shell">
        <header className="xed-practical-head">
          <h2 id={`${id}-heading`} className="xed-practical-heading">
            {data.title}
          </h2>
          {data.lead?.trim() ? <p className="xed-practical-lead">{data.lead}</p> : null}
        </header>

        <div
          className="xed-terms-acc"
          aria-label={data.accordionAriaLabel?.trim() || 'Terms and conditions'}
        >
          {data.items.map((item) => {
            const open = openId === item.id
            const panelId = `${baseId}-${item.id}-panel`
            const headerId = `${baseId}-${item.id}-header`
            return (
              <div
                key={item.id}
                className={`xed-terms-item${open ? ' is-open' : ''}`}
                id={item.id}
              >
                <button
                  type="button"
                  id={headerId}
                  className="xed-terms-trigger"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => toggle(item.id)}
                  onKeyDown={(e: KeyboardEvent<HTMLButtonElement>) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      toggle(item.id)
                    }
                  }}
                >
                  <span className="xed-terms-trigger-title">{item.title}</span>
                  <svg
                    className="xed-terms-chevron"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={headerId}
                  hidden={!open}
                  className="xed-terms-panel"
                >
                  <div className="xed-terms-panel-inner">{item.body}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
