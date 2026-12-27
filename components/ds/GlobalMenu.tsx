'use client'

import Link from 'next/link'
import { useEffect, useId, useRef } from 'react'

import { useBookingModal } from '@/components/booking/BookingModalContext'
import { EcotoneButton } from '@/components/ui/EcotoneButton'
import { IconChevronLeft, IconChevronRight, IconClose, IconMinus, IconPlus } from '@/components/ds/icons'
import { MenuEntry } from '@/components/ds/MenuEntry'
import { MenuItem } from '@/components/ds/MenuItem'
import { EcotoneTextLink, EcotoneTextLinkButton } from '@/components/ds/EcotoneTextLink'
import { CTA_IDS } from '@/lib/ctaIds'
import {
  DS_EXPERIENCE_CATEGORIES,
  DS_LODGE_GROUPS,
  DS_NAV_LINKS,
} from '@/lib/ds/navigation'
import { DS_ROUTES } from '@/lib/ds/routes'

import './ds.css'

export type GlobalMenuView =
  | 'closed'
  | 'desktop'
  | 'desktop-lodges'
  | 'mobile-main'
  | 'mobile-experiences'
  | 'mobile-category'
  | 'mobile-lodges'

export function GlobalMenu({
  view,
  categoryId,
  onClose,
  onViewChange,
  onCategoryChange,
  lockScroll = true,
}: {
  view: GlobalMenuView
  categoryId: string
  onClose: () => void
  onViewChange: (view: GlobalMenuView) => void
  onCategoryChange: (id: string) => void
  lockScroll?: boolean
}) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const { openPlanJourney } = useBookingModal()
  const category = DS_EXPERIENCE_CATEGORIES.find((item) => item.id === categoryId) ?? DS_EXPERIENCE_CATEGORIES[0]

  useEffect(() => {
    if (view === 'closed') return
    const previous = document.activeElement as HTMLElement | null
    if (lockScroll) {
      panelRef.current?.querySelector<HTMLElement>('button, a')?.focus()
      document.body.style.overflow = 'hidden'
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (lockScroll) {
        document.body.style.overflow = ''
        previous?.focus()
      }
    }
  }, [view, onClose, lockScroll])

  if (view === 'closed') return null

  const bookNow = () =>
    openPlanJourney({
      cta_id: CTA_IDS.HEADER_BOOK_NOW,
      button_location: 'header',
    })

  if (view === 'desktop-lodges') {
    return (
      <div className="ds-menu ds-menu--desktop ds-menu--lodges" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={panelRef}>
        <div className="ds-menu__lodges">
          <h2 id={titleId} className="sr-only">
            Lodges
          </h2>
          {DS_LODGE_GROUPS.map((group) => (
            <div key={group.id} className="ds-menu__lodge-col">
              <h3 className="ds-menu__lodge-heading">{group.label}</h3>
              <div className="ds-menu__rule" />
              {group.entries.map((entry) => (
                <div key={entry.href}>
                  <MenuEntry entry={entry} />
                  <div className="ds-menu__rule" />
                </div>
              ))}
            </div>
          ))}
        </div>
        <EcotoneTextLink href={DS_ROUTES.routes}>Discover our territories</EcotoneTextLink>
      </div>
    )
  }

  if (view === 'desktop') {
    const splitAt = Math.ceil(category.entries.length / 2)
    const columns = [category.entries.slice(0, splitAt), category.entries.slice(splitAt)].filter(
      (column) => column.length > 0,
    )

    return (
      <div className="ds-menu ds-menu--desktop" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={panelRef}>
        <div className="ds-menu__desktop-panel">
          <div className="ds-menu__categories">
            <p className="ds-menu__kicker" id={titleId}>
              EXPERIENCES
            </p>
            {DS_EXPERIENCE_CATEGORIES.map((item) => (
              <MenuItem
                key={item.id}
                label={item.label}
                active={item.id === category.id}
                onClick={() => onCategoryChange(item.id)}
              />
            ))}
            <EcotoneTextLink href={DS_ROUTES.experiences}>View all experiences</EcotoneTextLink>
          </div>
          <div className="ds-menu__products">
            <h2 className="ds-menu__heading">{category.label}</h2>
            <div className="ds-menu__columns">
              {columns.map((column) => (
                <div key={column[0]?.title} className="ds-menu__column">
                  {column.map((entry) => (
                    <div key={entry.title}>
                      <MenuEntry entry={entry} />
                      <div className="ds-menu__rule" />
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <EcotoneTextLink href={category.viewAllHref}>{category.viewAllLabel}</EcotoneTextLink>
          </div>
        </div>
        <div className="ds-menu__tailor">
          <div>
            <p className="ds-menu__tailor-title">Tailor-made journeys</p>
            <p className="ds-menu__tailor-copy">Your interests. Your dates. Your journey.</p>
          </div>
          <EcotoneTextLinkButton onClick={bookNow}>Plan your journey</EcotoneTextLinkButton>
        </div>
      </div>
    )
  }

  const lodgesExpanded = view === 'mobile-lodges'

  return (
    <div className="ds-menu ds-menu--mobile" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={panelRef}>
      <div className="ds-menu__mobile-header">
        <Link href={DS_ROUTES.home} className="ds-header__logo" aria-label="Ecotone home" onClick={onClose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-full-horizontal-906730.svg" alt="Ecotone" width={130} height={40} />
        </Link>
        <button type="button" className="ds-header__menu" aria-label="Close menu" onClick={onClose}>
          <IconClose />
        </button>
      </div>
      <div className="ds-menu__mobile-body">
        {view === 'mobile-main' || view === 'mobile-lodges' ? (
          <>
            <h2 id={titleId} className="sr-only">
              Menu
            </h2>
            {DS_NAV_LINKS.map((item) => (
              <div key={item.id}>
                {item.id === 'lodges' ? (
                  <>
                    <button
                      type="button"
                      className="ds-menu__mobile-row"
                      aria-expanded={lodgesExpanded}
                      onClick={() => onViewChange(lodgesExpanded ? 'mobile-main' : 'mobile-lodges')}
                    >
                      <span>{item.label}</span>
                      {lodgesExpanded ? <IconMinus /> : <IconPlus />}
                    </button>
                    {lodgesExpanded ? (
                      <div className="ds-menu__lodges-expanded">
                        {DS_LODGE_GROUPS.map((group) => (
                          <div key={group.id} className="ds-menu__lodge-group">
                            <p className="ds-menu__lodge-kicker">{group.label}</p>
                            {group.entries.map((entry) => (
                              <Link key={entry.href} href={entry.href} className="ds-menu__lodge-link" onClick={onClose}>
                                <span>{entry.title}</span>
                                <IconChevronRight />
                              </Link>
                            ))}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="ds-menu__rule" />
                    )}
                  </>
                ) : item.expandable ? (
                  <button
                    type="button"
                    className="ds-menu__mobile-row"
                    onClick={() => onViewChange('mobile-experiences')}
                  >
                    <span>{item.label}</span>
                    <IconPlus />
                  </button>
                ) : (
                  <Link href={item.href} className="ds-menu__mobile-row" onClick={onClose}>
                    <MenuItem label={item.label} breakpoint="mobile" />
                  </Link>
                )}
                {item.id === 'lodges' ? (lodgesExpanded ? <div className="ds-menu__rule" /> : null) : <div className="ds-menu__rule" />}
              </div>
            ))}
          </>
        ) : null}

        {view === 'mobile-experiences' ? (
          <>
            <button type="button" className="ds-menu__back" onClick={() => onViewChange('mobile-main')}>
              <IconChevronLeft />
              <span>Menu</span>
            </button>
            <h2 id={titleId} className="ds-menu__mobile-title">
              Experiences
            </h2>
            {DS_EXPERIENCE_CATEGORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                className="ds-menu__category-card"
                onClick={() => {
                  onCategoryChange(item.id)
                  onViewChange('mobile-category')
                }}
              >
                <MenuItem label={item.label} breakpoint="mobile" />
              </button>
            ))}
            <EcotoneTextLink href={DS_ROUTES.experiences} onClick={onClose}>
              View all experiences
            </EcotoneTextLink>
            <div className="ds-menu__tailor ds-menu__tailor--stack">
              <p className="ds-menu__tailor-title">Tailor-made journeys</p>
              <EcotoneTextLinkButton onClick={bookNow}>Plan your journey</EcotoneTextLinkButton>
            </div>
          </>
        ) : null}

        {view === 'mobile-category' ? (
          <>
            <button type="button" className="ds-menu__back" onClick={() => onViewChange('mobile-experiences')}>
              <IconChevronLeft />
              <span>Experiences</span>
            </button>
            <h2 id={titleId} className="ds-menu__mobile-title">
              {category.label}
            </h2>
            {category.entries.map((entry) => (
              <MenuEntry key={entry.title} entry={entry} />
            ))}
            <EcotoneTextLink href={category.viewAllHref} onClick={onClose}>
              {category.viewAllLabel}
            </EcotoneTextLink>
          </>
        ) : null}
      </div>
      <div className="ds-menu__mobile-footer">
        <EcotoneButton className="ec-btn--block" onClick={bookNow}>
          Book now
        </EcotoneButton>
        {view === 'mobile-main' || view === 'mobile-lodges' ? <p className="ds-menu__tagline">Stay, Explore & Learn.</p> : null}
      </div>
    </div>
  )
}
