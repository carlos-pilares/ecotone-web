'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'

import { normalizeHashHref } from '@/lib/inPageNavScroll'
import { PNAV_MOBILE_DRAWER_OPEN_EVENT } from '@/components/shared/InPageNavDrawerClient'

import type { ExperienceDetailNavGroup } from './types'

/**
 * Grouped primary sticky-nav links with an optional programme/itinerary secondary selector.
 * Used only when ExperienceDetailDocument.navGroups is set (Conservation Season).
 * Flat Family Discovery navigation remains the InPageNav default link list.
 */
export function ExperienceDetailGroupedNav({
  groups,
  activeSectionId,
}: {
  groups: ExperienceDetailNavGroup[]
  activeSectionId: string
}) {
  const activePrimary = useMemo(() => {
    return (
      groups.find((g) => g.sectionIds.includes(activeSectionId)) ??
      groups.find((g) => normalizeHashHref(g.href) === `#${activeSectionId}`) ??
      null
    )
  }, [groups, activeSectionId])

  const itineraryGroup = groups.find((g) => (g.children?.length ?? 0) > 0) ?? null
  const activeChild =
    itineraryGroup?.children?.find((c) => c.id === activeSectionId) ??
    itineraryGroup?.children?.find(
      (c) => normalizeHashHref(c.href) === `#${activeSectionId}`,
    ) ??
    null

  return (
    <div className="xed-gnav">
      <p className="xed-gnav-explore-label">Explore the programme</p>
      {groups.map((group) => {
        const isPrimaryActive = activePrimary?.id === group.id
        const hasChildren = (group.children?.length ?? 0) > 0

        if (hasChildren) {
          return (
            <ItineraryNavItem
              key={group.id}
              group={group}
              primaryActive={isPrimaryActive}
              activeChildId={activeChild?.id ?? null}
            />
          )
        }

        return (
          <a
            key={group.id}
            href={group.href}
            className={[
              'ipnav-link',
              'pnav-top',
              'xed-gnav-link',
              isPrimaryActive ? 'ipnav-link--active' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-current={isPrimaryActive ? 'location' : undefined}
          >
            <span className="xed-gnav-link-text">{group.label}</span>
            {isPrimaryActive ? (
              <span className="xed-gnav-active-dot" aria-hidden="true" />
            ) : null}
          </a>
        )
      })}
    </div>
  )
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className ?? 'xed-gnav-stage-chevron'}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

function ItineraryNavItem({
  group,
  primaryActive,
  activeChildId,
}: {
  group: ExperienceDetailNavGroup
  primaryActive: boolean
  activeChildId: string | null
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const children = group.children ?? []
  const activeChild = children.find((c) => c.id === activeChildId) ?? null

  // Whenever the mobile drawer opens, Programme starts collapsed so all primaries are visible.
  useEffect(() => {
    const onDrawerOpen = () => setOpen(false)
    document.addEventListener(PNAV_MOBILE_DRAWER_OPEN_EVENT, onDrawerOpen)
    return () => document.removeEventListener(PNAV_MOBILE_DRAWER_OPEN_EVENT, onDrawerOpen)
  }, [])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      // Mobile drawer keeps the accordion open until toggled; outside-dismiss is drawer-level.
      if (window.matchMedia('(max-width: 719px)').matches) return
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const toggle = () => setOpen((prev) => !prev)

  return (
    <div
      ref={rootRef}
      className={[
        'xed-gnav-itinerary',
        primaryActive ? 'is-active' : '',
        open ? 'is-open' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="xed-gnav-itinerary-primary">
        {/* Desktop: programme link + compact stage toggle (unchanged behaviour). */}
        <a
          href={group.href}
          className={[
            'ipnav-link',
            'pnav-top',
            'xed-gnav-link',
            'xed-gnav-programme-link',
            primaryActive ? 'ipnav-link--active' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-current={primaryActive && !activeChildId ? 'location' : undefined}
        >
          <span className="xed-gnav-link-text">{group.label}</span>
          {primaryActive && !activeChildId ? (
            <span className="xed-gnav-active-dot" aria-hidden="true" />
          ) : null}
        </a>
        <button
          type="button"
          className="xed-gnav-stage-toggle xed-gnav-stage-toggle--desktop"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={
            activeChild
              ? `${group.label} stages, current: ${activeChild.label}`
              : `Expand ${group.label} stages`
          }
          title={activeChild?.label ?? `${group.label} stages`}
          onClick={toggle}
        >
          <span className="xed-gnav-stage-current" aria-hidden="true">
            {activeChild?.label ?? 'Stages'}
          </span>
          <ChevronIcon />
        </button>

        {/* Mobile: entire Programme row is the expand/collapse control. */}
        <button
          type="button"
          className={[
            'xed-gnav-programme-row',
            primaryActive ? 'is-active' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-expanded={open}
          aria-controls={listId}
          aria-label={
            open ? `Collapse ${group.label} stages` : `Expand ${group.label} stages`
          }
          onClick={toggle}
        >
          <span className="xed-gnav-programme-row-label">{group.label}</span>
          {primaryActive ? (
            <span className="xed-gnav-active-dot" aria-hidden="true" />
          ) : null}
          <ChevronIcon className="xed-gnav-stage-chevron xed-gnav-programme-row-chevron" />
        </button>
      </div>

      <div id={listId} className="xed-gnav-stage-panel" hidden={!open}>
        {activeChild ? (
          <p className="xed-gnav-stage-now">
            Current: <strong>{activeChild.label}</strong>
          </p>
        ) : null}
        <ul className="xed-gnav-stage-list" role="list">
          {children.map((child) => {
            const childActive = child.id === activeChildId
            return (
              <li key={child.id}>
                <a
                  href={child.href}
                  className={[
                    'xed-gnav-stage-link',
                    childActive ? 'is-active' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  aria-current={childActive ? 'location' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {child.label}
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
