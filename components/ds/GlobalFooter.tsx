'use client'

import Link from 'next/link'

import { useBookingModal } from '@/components/booking/BookingModalContext'
import { IconFacebook, IconInstagram, IconLinkedIn } from '@/components/ds/icons'
import { openConsentPreferences } from '@/lib/consent'
import { CTA_IDS } from '@/lib/ctaIds'
import { DS_LODGE_LINKS } from '@/lib/ds/navigation'
import { DS_ROUTES, DS_SOCIAL } from '@/lib/ds/routes'

import './ds.css'

export function GlobalFooter() {
  const { openPlanJourney } = useBookingModal()

  return (
    <footer className="ds-footer">
      <div className="ds-footer__main">
        <div className="ds-footer__top">
          <div className="ds-footer__brand">
            <div className="ds-footer__logos">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ds-footer__logo" src="/brand/logo-full-horizontal-cream.svg" alt="Ecotone" width={165} height={51} />
              <span className="ds-footer__divider" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ds-footer__bcorp" src="/ds/icons/b-corp.svg" alt="Certified B Corporation" width={37} height={54} />
            </div>
            <p>People meet nature. Immersive journeys connecting travel, science and conservation.</p>
            <div className="ds-footer__social">
              <a href={DS_SOCIAL.instagram} aria-label="Ecotone on Instagram" target="_blank" rel="noopener noreferrer">
                <IconInstagram />
              </a>
              <a href={DS_SOCIAL.facebook} aria-label="Ecotone on Facebook" target="_blank" rel="noopener noreferrer">
                <IconFacebook />
              </a>
              <a href={DS_SOCIAL.linkedin} aria-label="Ecotone on LinkedIn" target="_blank" rel="noopener noreferrer">
                <IconLinkedIn />
              </a>
            </div>
          </div>
          <div className="ds-footer__col">
            <p className="ds-footer__heading">Explore</p>
            <Link href={DS_ROUTES.experiences}>Experiences</Link>
            <Link href={DS_ROUTES.routes}>Routes</Link>
            <Link href={DS_ROUTES.about}>About</Link>
            <Link href={DS_ROUTES.journal}>Blog</Link>
          </div>
          <div className="ds-footer__col">
            <p className="ds-footer__heading">Lodges</p>
            {DS_LODGE_LINKS.map((lodge) => (
              <Link key={lodge.href} href={lodge.href}>
                {lodge.label}
              </Link>
            ))}
          </div>
          <div className="ds-footer__col">
            <p className="ds-footer__heading">The company</p>
            <button
              type="button"
              className="ds-footer__talk"
              onClick={() =>
                openPlanJourney({
                  cta_id: CTA_IDS.HEADER_BOOK_NOW,
                  button_location: 'reserve_section',
                })
              }
            >
              Talk to us
            </button>
          </div>
        </div>
        <div className="ds-footer__legal">
          <p>© 2026 Ecotone</p>
          <div className="ds-footer__legal-links">
            <Link href={DS_ROUTES.terms}>Terms & conditions</Link>
            <Link href={DS_ROUTES.privacy}>Privacy policy</Link>
            <button type="button" onClick={() => openConsentPreferences()}>
              Cookie policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
