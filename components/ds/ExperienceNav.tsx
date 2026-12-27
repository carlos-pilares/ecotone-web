'use client'

import { useState } from 'react'

import { IconChevronRightDark } from '@/components/ds/icons'
import { EcotoneButton } from '@/components/ui/EcotoneButton'

import './ds.css'

export type ExperienceNavMaterial = 'regular' | 'solid'

export const EXPERIENCE_NAV_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'projects', label: 'The projects' },
  { id: 'itinerary', label: 'Itinerary' },
  { id: 'stay', label: 'Where you’ll stay' },
  { id: 'included', label: 'What’s included' },
  { id: 'apply', label: 'Before you apply' },
  { id: 'dates', label: 'Dates & pricing' },
  { id: 'terms', label: 'Terms' },
] as const

export function ExperienceNav({
  material = 'regular',
  activeId = 'overview',
  sections = EXPERIENCE_NAV_SECTIONS,
  onBook,
  defaultExpanded = false,
}: {
  material?: ExperienceNavMaterial
  activeId?: string
  sections?: readonly { id: string; label: string }[]
  onBook?: () => void
  defaultExpanded?: boolean
}) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const active = sections.find((section) => section.id === activeId) ?? sections[0]

  return (
    <nav
      className={['ds-experience-nav', `ds-experience-nav--${material}`, expanded ? 'ds-experience-nav--expanded' : '']
        .filter(Boolean)
        .join(' ')}
      aria-label="Experience sections"
    >
      <div className="ds-experience-nav__bar">
        <div className="ds-experience-nav__desktop">
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={section.id === active.id ? 'ds-experience-nav__link is-active' : 'ds-experience-nav__link'}
              aria-current={section.id === active.id ? 'location' : undefined}
            >
              {section.label}
            </a>
          ))}
        </div>
        <button
          type="button"
          className="ds-experience-nav__disclosure"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          <span>{active.label}</span>
          <span className="ds-experience-nav__chevron" aria-hidden="true">
            <IconChevronRightDark />
          </span>
        </button>
        <EcotoneButton size="compact" onClick={onBook}>
          Book now
        </EcotoneButton>
      </div>
      {expanded ? (
        <div className="ds-experience-nav__mobile-list">
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={section.id === active.id ? 'ds-experience-nav__link is-active' : 'ds-experience-nav__link'}
              aria-current={section.id === active.id ? 'location' : undefined}
              onClick={() => setExpanded(false)}
            >
              {section.label}
            </a>
          ))}
        </div>
      ) : null}
    </nav>
  )
}
