'use client'

import { EcotoneRating } from '@/components/ds/EcotoneRating'
import { EcotoneTextLink } from '@/components/ds/EcotoneTextLink'
import { Glass } from '@/components/ds/Glass'
import { IconPlus } from '@/components/ds/icons'
import { useBookingModal } from '@/components/booking/BookingModalContext'
import { EcotoneButton } from '@/components/ui/EcotoneButton'
import { EcotoneIconButton } from '@/components/ui/EcotoneIconButton'
import { CTA_IDS } from '@/lib/ctaIds'
import { DS_ROUTES } from '@/lib/ds/routes'

import './ds.css'

export function ExperienceCommercialHero() {
  const { openExperienceBooking } = useBookingModal()

  return (
    <section className="ds-experience-hero">
      <p className="ds-experience-hero__crumb">
        <span className="ds-experience-hero__crumb-desktop">
          Home  ›  Experiences  ›  Camanti  ›  Soqtapata Pristine Immersion
        </span>
        <span className="ds-experience-hero__crumb-mobile">Home  ›  Experiences  ›  Camanti</span>
      </p>
      <div className="ds-experience-hero__intro">
        <div className="ds-experience-hero__identity">
          <p className="ds-experience-hero__kicker">CLASSIC NATURE</p>
          <h1 className="ds-experience-hero__title">
            Soqtapata
            <span>Pristine Immersion</span>
          </h1>
          <p className="ds-experience-hero__lede">The cloud forest, unfiltered.</p>
          <p className="ds-experience-hero__duration">3 days · 2 nights</p>
          <div className="ds-experience-hero__rating">
            <EcotoneRating />
            <p className="ds-experience-hero__score">4.9</p>
            <p className="ds-experience-hero__reviews">10 reviews</p>
            <span className="ds-experience-hero__lodge-desktop">
              ·
              <EcotoneTextLink href={DS_ROUTES.lodges.soqtapata} intent="contextual">
                Soqtapata Lodge
              </EcotoneTextLink>
            </span>
          </div>
        </div>
        <aside className="ds-experience-hero__price ds-experience-hero__price--desktop">
          <p className="ds-experience-hero__price-kicker">ALL-INCLUSIVE JOURNEY</p>
          <p className="ds-experience-hero__price-note">From · per person</p>
          <p className="ds-experience-hero__price-value">USD 986</p>
          <p className="ds-experience-hero__price-note">Departure from Cusco</p>
          <EcotoneButton
            className="ec-btn--block"
            onClick={() =>
              openExperienceBooking(
                {
                  experienceName: 'Soqtapata Pristine Immersion',
                  imageSrc: '/ds/experience/immersion.jpg',
                  imageAlt: 'Cloud forest immersion',
                  route: 'Camanti',
                  duration: '3 days · 2 nights',
                  programType: 'Classic nature',
                  priceLine: 'From USD 986',
                  priceSub: 'per person',
                },
                { cta_id: CTA_IDS.EXPERIENCE_HERO_BOOK, button_location: 'hero' },
              )
            }
          >
            Book now
          </EcotoneButton>
        </aside>
      </div>
      <div className="ds-experience-hero__mosaic">
        <div className="ds-experience-hero__primary">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ds/experience/immersion.jpg" alt="Guests in the cloud forest" />
        </div>
        <div className="ds-experience-hero__support">
          <div className="ds-experience-hero__forest">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ds/experience/forest.jpg" alt="Forest exploration" />
          </div>
          <div className="ds-experience-hero__details">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/ds/lodge/soqtapata.jpg" alt="Soqtapata Lodge" />
            </div>
            <div className="ds-experience-hero__reveal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/ds/experience/bridge.jpg" alt="Forest bridge" />
              <Glass tone="dark" material="translucent" className="ds-experience-hero__glass">
                <p>All photos</p>
                <EcotoneIconButton surface="clear-dark" aria-label="All photos" icon={<IconPlus tone="light" size={24} />} />
              </Glass>
            </div>
          </div>
        </div>
      </div>
      <div className="ds-experience-hero__mobile-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ds/experience/immersion.jpg" alt="Guests in the cloud forest" />
        <Glass tone="dark" material="translucent" className="ds-experience-hero__glass">
          <p>All photos</p>
          <EcotoneIconButton surface="clear-dark" aria-label="All photos" icon={<IconPlus tone="light" size={24} />} />
        </Glass>
      </div>
      <div className="ds-experience-hero__mobile-meta">
        <EcotoneTextLink href={DS_ROUTES.lodges.soqtapata} intent="contextual">
          Soqtapata Lodge
        </EcotoneTextLink>
        <aside className="ds-experience-hero__price">
          <p className="ds-experience-hero__price-kicker">ALL-INCLUSIVE JOURNEY</p>
          <div className="ds-experience-hero__price-row">
            <div>
              <p className="ds-experience-hero__price-note">From · per person</p>
              <p className="ds-experience-hero__price-value">USD 986</p>
            </div>
            <EcotoneButton
              onClick={() =>
                openExperienceBooking(
                  {
                    experienceName: 'Soqtapata Pristine Immersion',
                    imageSrc: '/ds/experience/immersion.jpg',
                    imageAlt: 'Cloud forest immersion',
                    route: 'Camanti',
                    duration: '3 days · 2 nights',
                    programType: 'Classic nature',
                    priceLine: 'From USD 986',
                    priceSub: 'per person',
                  },
                  { cta_id: CTA_IDS.EXPERIENCE_HERO_BOOK, button_location: 'hero' },
                )
              }
            >
              Book now
            </EcotoneButton>
          </div>
        </aside>
      </div>
    </section>
  )
}
