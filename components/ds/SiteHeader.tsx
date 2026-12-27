'use client'

import Link from 'next/link'

import { EcotoneButton } from '@/components/ui/EcotoneButton'
import { IconMenu } from '@/components/ds/icons'
import { useBookingModal } from '@/components/booking/BookingModalContext'
import { CTA_IDS } from '@/lib/ctaIds'
import { DS_NAV_LINKS } from '@/lib/ds/navigation'
import { DS_ROUTES } from '@/lib/ds/routes'

import './ds.css'

export type SiteHeaderTone = 'on-media' | 'solid'

export function DsSiteHeader({
  tone = 'solid',
  menuOpen = false,
  onMenuToggle,
  onExperiencesOpen,
  onLodgesOpen,
}: {
  tone?: SiteHeaderTone
  menuOpen?: boolean
  onMenuToggle?: () => void
  onExperiencesOpen?: () => void
  onLodgesOpen?: () => void
}) {
  const { openPlanJourney } = useBookingModal()
  const logo =
    tone === 'on-media' ? '/brand/logo-full-horizontal-ece5d5.svg' : '/brand/logo-full-horizontal-906730.svg'

  return (
    <header className={`ds-header ds-header--${tone}`}>
      <div className="ds-header__inner">
        <Link href={DS_ROUTES.home} className="ds-header__logo" aria-label="Ecotone home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="Ecotone" width={130} height={40} />
        </Link>
        <nav className="ds-header__nav" aria-label="Primary">
          {DS_NAV_LINKS.map((item) =>
            item.id === 'experiences' ? (
              <button
                key={item.id}
                type="button"
                className="ds-header__link"
                aria-expanded={menuOpen}
                onClick={onExperiencesOpen}
              >
                {item.label}
              </button>
            ) : item.id === 'lodges' ? (
              <button key={item.id} type="button" className="ds-header__link" onClick={onLodgesOpen}>
                {item.label}
              </button>
            ) : (
              <Link key={item.id} href={item.href} className="ds-header__link">
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <EcotoneButton
          size="compact"
          onClick={() =>
            openPlanJourney({
              cta_id: CTA_IDS.HEADER_BOOK_NOW,
              button_location: 'header',
            })
          }
        >
          Book now
        </EcotoneButton>
        <button
          type="button"
          className="ds-header__menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={onMenuToggle}
        >
          <IconMenu tone={tone === 'on-media' ? 'on-media' : 'solid'} />
        </button>
      </div>
    </header>
  )
}
