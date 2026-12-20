'use client'

import { useEffect, useMemo, useState, type MouseEvent } from 'react'

import { ManuVolunteerBrandLogo } from '../manu-conservation-volunteer/ManuVolunteerBrandLogo'

import { useMfc2027Campaign } from './Mfc2027CampaignContext'
import { Mfc2027CtaLink } from './Mfc2027CtaLink'
import { MFC2027_CTA_HEADER } from './mfc2027-campaign'
import {
  isMfc2027CtaLocation,
  trackMfc2027CtaClick,
} from '@/lib/trackMfc2027Analytics'

const CTA_ARIA = 'Get the full programme'
const SCROLL_SOLID_AT = 8
const NAV_ITEMS = [
  { href: '#the-experience', label: 'The experience' },
  { href: '#crew', label: 'The crew' },
  { href: '#programme', label: 'Programme' },
  { href: '#departures-2027', label: '2027 departures' },
  { href: '#faqs', label: 'FAQs' },
] as const

function stickyOffsetPx(): number {
  const topbar = document.querySelector('.mfc2027-topbar') as HTMLElement | null
  const h = topbar?.getBoundingClientRect().height ?? 66
  return Math.round(h + 12)
}

function scrollToSection(hash: string) {
  const id = hash.replace(/^#/, '')
  const target = document.getElementById(id)
  if (!target) return

  const top = target.getBoundingClientRect().top + window.scrollY - stickyOffsetPx()
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  window.history.replaceState(null, '', hash)
}

export function Mfc2027StickyHeader() {
  const { openModal } = useMfc2027Campaign()
  const [solid, setSolid] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeHash, setActiveHash] = useState('#the-experience')

  useEffect(() => {
    const sync = () => setSolid(window.scrollY > SCROLL_SOLID_AT)
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    return () => window.removeEventListener('scroll', sync)
  }, [])

  useEffect(() => {
    const onHash = () => {
      setActiveHash(window.location.hash || '#the-experience')
    }
    onHash()
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileOpen])

  useEffect(() => {
    if (!mobileOpen) return
    const onEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    const onPointerAway = (event: Event) => {
      const target = event.target
      if (!(target instanceof Element)) return
      if (target.closest('.mfc2027-topbar, .mfc2027-mobile-menu, .mfc2027-mobile-menu-btn')) {
        return
      }
      setMobileOpen(false)
    }
    document.addEventListener('keydown', onEsc)
    document.addEventListener('pointerdown', onPointerAway, true)
    return () => {
      document.removeEventListener('keydown', onEsc)
      document.removeEventListener('pointerdown', onPointerAway, true)
    }
  }, [mobileOpen])

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 899) setMobileOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const navItems = useMemo(() => NAV_ITEMS, [])

  const closeDrawer = () => setMobileOpen(false)

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault()
    closeDrawer()
    setActiveHash(href)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollToSection(href)
      })
    })
  }

  const handleMobileCta = () => {
    closeDrawer()
    const location = 'header'
    if (!isMfc2027CtaLocation(location)) return
    trackMfc2027CtaClick({
      cta_label: MFC2027_CTA_HEADER,
      cta_location: location,
    })
    window.setTimeout(() => {
      openModal(location)
    }, 40)
  }

  return (
    <header className={`mfc2027-topbar${solid ? ' mfc2027-topbar--solid' : ''}${mobileOpen ? ' is-mobile-open' : ''}`}>
      <div className="mfc2027-topbar-inner">
        <div className="mfc2027-nav-main">
          <ManuVolunteerBrandLogo tone="gold" wrapClassName="mcv-logo-wrap--header" />

          <nav className="mfc2027-programme-nav" aria-label="Manu Field Crew sections">
            {navItems.map((item) => {
              const active = activeHash === item.href
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={active ? 'is-active' : undefined}
                  aria-current={active ? 'location' : undefined}
                  onClick={(event) => handleNavClick(event, item.href)}
                >
                  {item.label}
                </a>
              )
            })}
          </nav>
        </div>

        <div className="mfc2027-nav-actions">
          <Mfc2027CtaLink
            variant="nav"
            className="mfc2027-header-cta"
            ctaLocation="header"
            ariaLabel={CTA_ARIA}
          >
            {MFC2027_CTA_HEADER}
          </Mfc2027CtaLink>
          <button
            type="button"
            className="mfc2027-mobile-menu-btn"
            aria-expanded={mobileOpen}
            aria-controls="mfc2027MobileMenu"
            aria-label={mobileOpen ? 'Close section navigation' : 'Open section navigation'}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <div id="mfc2027MobileMenu" className="mfc2027-mobile-menu" hidden={!mobileOpen}>
        <nav className="mfc2027-mobile-menu-links" aria-label="Manu Field Crew mobile sections">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(event) => handleNavClick(event, item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="mfc2027-btn mfc2027-mobile-menu-cta"
          aria-label={CTA_ARIA}
          onClick={handleMobileCta}
        >
          {MFC2027_CTA_HEADER}
        </button>
      </div>
      {mobileOpen ? (
        <button
          type="button"
          className="mfc2027-mobile-menu-backdrop"
          aria-label="Close section navigation"
          onClick={closeDrawer}
        />
      ) : null}
    </header>
  )
}
