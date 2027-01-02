'use client'

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { Glass } from '@/components/ds/Glass'
import { IconChevronRightDark, IconChevronRightWhite } from '@/components/ds/icons'
import { EcotoneButton } from '@/components/ui/EcotoneButton'

import './ds.css'

export type ExperienceNavMaterial = 'regular' | 'solid' | 'glass'
export type ExperienceNavTone = 'light' | 'dark' | 'adaptive'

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

type NavSection = { id: string; label: string }

const SURFACE_SELECTOR = '[data-nav-surface]'
const TONE_HYSTERESIS_PX = 28

function readSurfaceTone(sampleY: number, previous: 'light' | 'dark'): 'light' | 'dark' {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>(SURFACE_SELECTOR))
  let match: HTMLElement | null = null
  for (const node of nodes) {
    const rect = node.getBoundingClientRect()
    if (rect.top <= sampleY && rect.bottom >= sampleY) match = node
  }
  if (!match) return previous
  const next = match.dataset.navSurface === 'dark' ? 'dark' : 'light'
  if (next === previous) return previous
  const rect = match.getBoundingClientRect()
  if (sampleY < rect.top + TONE_HYSTERESIS_PX || sampleY > rect.bottom - TONE_HYSTERESIS_PX) {
    return previous
  }
  return next
}

function writeStickyOffset(height: number) {
  const offset = Math.ceil(height + 36)
  document.documentElement.style.setProperty('--ds-experience-nav-sticky-offset', `${offset}px`)
}

function readScrollY() {
  return window.scrollY || document.documentElement.scrollTop || 0
}

export function ExperienceNav({
  material = 'regular',
  activeId = 'overview',
  sections = EXPERIENCE_NAV_SECTIONS,
  onBook,
  bookLabel = 'Book now',
  defaultExpanded = false,
  label = 'Experience sections',
  title,
  duration,
  durationCompact,
  tone = 'adaptive',
  floating = false,
  contained = false,
  revealAfter = '.ds-page-hero',
}: {
  material?: ExperienceNavMaterial
  activeId?: string
  sections?: readonly NavSection[]
  onBook?: () => void
  bookLabel?: string
  defaultExpanded?: boolean
  label?: string
  title?: string
  duration?: string
  durationCompact?: string
  tone?: ExperienceNavTone
  floating?: boolean
  contained?: boolean
  revealAfter?: string
}) {
  const glass = material === 'glass'
  const [expanded, setExpanded] = useState(defaultExpanded)
  const [collapsing, setCollapsing] = useState(false)
  const [compact, setCompact] = useState(false)
  const overlayOpen = glass && compact && (expanded || collapsing)
  const [stuck, setStuck] = useState(false)
  const [revealed, setRevealed] = useState(!floating || contained)
  const [resolvedTone, setResolvedTone] = useState<'light' | 'dark'>(tone === 'dark' ? 'dark' : 'light')
  const [mounted, setMounted] = useState(false)
  const hostRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const probeRef = useRef<HTMLDivElement>(null)
  const disclosureRef = useRef<HTMLButtonElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)
  const scrollLockYRef = useRef(0)
  const collapsedHeightRef = useRef(0)
  const bodyStyleRef = useRef<{ position: string; top: string; width: string; overflow: string } | null>(null)
  const pendingSectionRef = useRef<string | null>(null)
  const panelId = useId()
  const active = sections.find((section) => section.id === activeId) ?? sections[0]
  const identity = title?.trim() || ''
  const durationLabel = compact ? durationCompact || duration : duration
  const secondary = durationLabel
    ? compact
      ? `${durationLabel} · ${active.label}`
      : durationLabel
    : compact
      ? active.label
      : undefined

  const closeMenu = useCallback((restoreFocus: boolean) => {
    setExpanded(false)
    setCollapsing(true)
    if (restoreFocus) {
      window.requestAnimationFrame(() => disclosureRef.current?.focus({ preventScroll: true }))
    }
  }, [])

  const lockPage = useCallback(() => {
    if (document.documentElement.classList.contains('ds-experience-nav-lock') && document.body.style.position === 'fixed') {
      return
    }
    const scrollY = readScrollY()
    scrollLockYRef.current = scrollY
    collapsedHeightRef.current = hostRef.current?.offsetHeight ?? 0
    const { style } = document.body
    bodyStyleRef.current = {
      position: style.position,
      top: style.top,
      width: style.width,
      overflow: style.overflow,
    }
    document.documentElement.classList.add('ds-experience-nav-lock')
    document.documentElement.dataset.navScrollY = String(scrollY)
    style.position = 'fixed'
    style.top = `-${scrollY}px`
    style.width = '100%'
    style.overflow = 'hidden'
  }, [])

  const unlockPage = useCallback(() => {
    if (!document.documentElement.classList.contains('ds-experience-nav-lock') && document.body.style.position !== 'fixed') {
      return
    }
    const previous = bodyStyleRef.current
    const stored = Number(document.documentElement.dataset.navScrollY)
    const scrollY = Number.isFinite(stored) ? stored : scrollLockYRef.current
    const { style } = document.body
    style.position = previous?.position ?? ''
    style.top = previous?.top ?? ''
    style.width = previous?.width ?? ''
    style.overflow = previous?.overflow ?? ''
    bodyStyleRef.current = null
    window.scrollTo({ top: scrollY, behavior: 'instant' })
    document.documentElement.classList.remove('ds-experience-nav-lock')
    delete document.documentElement.dataset.navScrollY
    const pending = pendingSectionRef.current
    pendingSectionRef.current = null
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: scrollY, behavior: 'instant' })
      if (!pending) return
      const target = document.getElementById(pending)
      const offset = Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--ds-experience-nav-sticky-offset'),
      ) || 108
      if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY - offset
        window.scrollTo({ top, behavior: 'instant' })
      }
      window.history.replaceState(null, '', `#${pending}`)
    })
  }, [])

  const handleBook = () => {
    if (expanded || collapsing) {
      pendingSectionRef.current = null
      setCollapsing(false)
      setExpanded(false)
      if (floating) unlockPage()
    }
    onBook?.()
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  useLayoutEffect(() => {
    if (!glass) return
    const nav = navRef.current
    const probe = probeRef.current
    if (!nav || !probe) return

    const measure = () => {
      const mobile = window.matchMedia('(max-width: 767px)').matches
      const available = nav.clientWidth - (mobile ? 24 : 32)
      setCompact(mobile || probe.scrollWidth > available)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(nav)
    observer.observe(probe)
    window.addEventListener('resize', measure)
    void document.fonts?.ready.then(measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [glass, identity, duration, durationCompact, sections])

  useEffect(() => {
    if (!glass || !floating) return
    if (contained) {
      const sentinel = sentinelRef.current
      if (!sentinel) return
      const observer = new IntersectionObserver(
        ([entry]) => setStuck(entry.boundingClientRect.bottom < 12),
        { threshold: [0, 1], rootMargin: '0px' },
      )
      observer.observe(sentinel)
      return () => observer.disconnect()
    }

    const update = () => {
      const hero = document.querySelector<HTMLElement>(revealAfter)
      if (!hero) {
        setRevealed(true)
        setStuck(true)
        return
      }
      const bottom = hero.getBoundingClientRect().bottom
      setRevealed((previous) => (previous ? bottom <= 40 : bottom <= 12))
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [contained, floating, glass, revealAfter])

  useEffect(() => {
    if (!floating || contained) return
    setStuck(revealed)
    if (!revealed && (expanded || collapsing)) {
      pendingSectionRef.current = null
      setCollapsing(false)
      setExpanded(false)
      unlockPage()
    }
  }, [collapsing, contained, expanded, floating, revealed, unlockPage])

  useEffect(() => {
    if (!glass) return
    if (tone === 'light' || tone === 'dark') {
      setResolvedTone(tone)
      return
    }

    const update = () => {
      const nav = navRef.current
      if (!nav) return
      const rect = nav.getBoundingClientRect()
      const sampleY = rect.top + Math.min(rect.height, 72) / 2
      setResolvedTone((previous) => readSurfaceTone(sampleY, previous))
    }

    update()
    window.addEventListener('scroll', update, { passive: true, capture: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update, { capture: true })
      window.removeEventListener('resize', update)
    }
  }, [glass, tone, expanded, compact])

  useEffect(() => {
    if (!glass || !floating) return
    const nav = navRef.current
    if (!nav) return
    const update = () => {
      const bar = nav.querySelector<HTMLElement>('.ds-experience-nav__bar')
      writeStickyOffset((bar ?? nav).getBoundingClientRect().height)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(nav)
    const bar = nav.querySelector('.ds-experience-nav__bar')
    if (bar) observer.observe(bar)
    return () => observer.disconnect()
  }, [floating, glass, expanded, compact, identity, duration])

  useEffect(() => {
    if (!glass) return
    const syncScroll = () => {
      if (document.documentElement.classList.contains('ds-experience-nav-lock')) return
      scrollLockYRef.current = readScrollY()
    }
    syncScroll()
    window.addEventListener('scroll', syncScroll, { passive: true })
    return () => window.removeEventListener('scroll', syncScroll)
  }, [glass])

  useEffect(() => {
    if (!collapsing) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timeout = window.setTimeout(() => setCollapsing(false), reduce ? 0 : 180)
    return () => window.clearTimeout(timeout)
  }, [collapsing])

  useLayoutEffect(() => {
    if (!overlayOpen) return
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : disclosureRef.current
    if (floating && !document.documentElement.classList.contains('ds-experience-nav-lock')) lockPage()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeMenu(true)
        return
      }
      if (event.key !== 'Tab') return
      const nav = navRef.current
      if (!nav) return
      const focusable = Array.from(
        nav.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      ).filter((node) => node.tabIndex !== -1 && !node.hasAttribute('inert') && node.offsetParent !== null)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    const panel = navRef.current?.querySelector<HTMLElement>('.ds-experience-nav__panel')
    window.requestAnimationFrame(() => panel?.focus())

    return () => {
      if (floating) unlockPage()
      document.removeEventListener('keydown', onKey)
    }
  }, [closeMenu, floating, lockPage, overlayOpen, unlockPage])

  if (!glass) {
    return (
      <nav
        className={['ds-experience-nav', `ds-experience-nav--${material}`, expanded ? 'ds-experience-nav--expanded' : '']
          .filter(Boolean)
          .join(' ')}
        aria-label={label}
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
            {bookLabel}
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

  const glassMaterial = overlayOpen ? 'navigation-expanded' : 'navigation-floating'
  const showModal = overlayOpen
  const chevron = resolvedTone === 'dark' ? <IconChevronRightWhite /> : <IconChevronRightDark />
  const accessibleTitle = identity || label

  const nav = (
    <nav
      ref={navRef}
      className={[
        'ds-experience-nav',
        'ds-experience-nav--glass',
        `ds-experience-nav--${resolvedTone}`,
        compact ? 'ds-experience-nav--compact' : '',
        expanded && compact ? 'ds-experience-nav--expanded' : '',
        duration ? 'ds-experience-nav--has-duration' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={label}
    >
      <Glass className="ds-experience-nav__glass" tone={resolvedTone} material={glassMaterial} />
      <div className="ds-experience-nav__content">
        <div className="ds-experience-nav__bar">
          {identity ? (
            <div className="ds-experience-nav__identity">
              <p className="ds-experience-nav__title" title={identity}>
                {identity}
              </p>
              {secondary && !compact ? <p className="ds-experience-nav__meta">{secondary}</p> : null}
            </div>
          ) : null}
          <div className="ds-experience-nav__desktop" hidden={compact} inert={compact || undefined}>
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
            ref={disclosureRef}
            type="button"
            className="ds-experience-nav__disclosure"
            aria-expanded={expanded}
            aria-controls={panelId}
            aria-label={`${accessibleTitle}${secondary ? `, ${secondary}` : ''}`}
            onClick={() => {
              if (expanded) closeMenu(true)
              else {
                setCollapsing(false)
                if (floating) lockPage()
                setExpanded(true)
              }
            }}
          >
            <span className="ds-experience-nav__disclosure-copy">
              <span className="ds-experience-nav__title">{identity || active.label}</span>
              {secondary ? <span className="ds-experience-nav__meta">{secondary}</span> : null}
            </span>
            <span className="ds-experience-nav__chevron" aria-hidden="true">
              {chevron}
            </span>
          </button>
          <EcotoneButton size="compact" onClick={handleBook}>
            {bookLabel}
          </EcotoneButton>
        </div>
        <div
          id={panelId}
          className="ds-experience-nav__panel"
          tabIndex={-1}
          aria-hidden={!expanded || !compact}
          inert={!expanded || !compact || undefined}
        >
          <div className="ds-experience-nav__panel-inner">
            <div className="ds-experience-nav__divider" />
            <div className="ds-experience-nav__mobile-list">
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className={section.id === active.id ? 'ds-experience-nav__link is-active' : 'ds-experience-nav__link'}
                  aria-current={section.id === active.id ? 'location' : undefined}
                  tabIndex={expanded && compact ? 0 : -1}
                  onClick={(event) => {
                    event.preventDefault()
                    pendingSectionRef.current = section.id
                    closeMenu(false)
                    if (!floating) {
                      const id = section.id
                      pendingSectionRef.current = null
                      document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' })
                      window.history.replaceState(null, '', `#${id}`)
                    }
                  }}
                >
                  {section.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div ref={probeRef} className="ds-experience-nav__probe" aria-hidden="true" inert>
        {identity ? (
          <span className="ds-experience-nav__identity">
            <span className="ds-experience-nav__title">{identity}</span>
            {duration ? <span className="ds-experience-nav__meta">{duration}</span> : null}
          </span>
        ) : null}
        <span className="ds-experience-nav__desktop">
          {sections.map((section) => (
            <span key={section.id} className="ds-experience-nav__link">
              {section.label}
            </span>
          ))}
        </span>
        <EcotoneButton size="compact">{bookLabel}</EcotoneButton>
      </div>
    </nav>
  )

  const backdrop =
    mounted && showModal
      ? createPortal(
          <button
            type="button"
            className={[
              'ds-experience-nav-backdrop',
              resolvedTone === 'dark' ? 'ds-experience-nav-backdrop--dark' : '',
              contained ? 'ds-experience-nav-backdrop--contained' : '',
              'is-open',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-label="Close section menu"
            onClick={() => closeMenu(true)}
          />,
          contained && hostRef.current?.parentElement ? hostRef.current.parentElement : document.body,
        )
      : null

  const tree = (
    <>
      {floating && contained ? <div ref={sentinelRef} className="ds-experience-nav-sentinel" aria-hidden="true" /> : null}
      {showModal && floating && contained ? (
        <div className="ds-experience-nav-spacer" style={{ height: collapsedHeightRef.current }} aria-hidden="true" />
      ) : null}
      <div
        ref={hostRef}
        className={[
          'ds-experience-nav-host',
          floating ? 'ds-experience-nav-host--floating' : '',
          contained ? 'ds-experience-nav-host--contained' : '',
          stuck ? 'is-stuck' : '',
          floating && !contained && revealed ? 'is-revealed' : '',
          floating && !contained && !revealed ? 'is-concealed' : '',
          showModal ? 'is-modal' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-hidden={floating && !contained && !revealed ? true : undefined}
        inert={floating && !contained && !revealed ? true : undefined}
      >
        {nav}
      </div>
      {backdrop}
    </>
  )

  return tree
}
