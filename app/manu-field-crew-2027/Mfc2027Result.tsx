'use client'

import Link from 'next/link'
import { useEffect, useRef, useSyncExternalStore } from 'react'

import {
  openMfc2027Calendly,
  openMfc2027WeTravelBooking,
  openMfc2027WhatsApp,
  trackMfc2027ResultView,
} from '@/lib/trackMfc2027Analytics'

import { ManuVolunteerBrandLogo } from '../manu-conservation-volunteer/ManuVolunteerBrandLogo'
import { WonderJourneyCardImage } from '../wonder-beyond-the-wonder/WonderResponsiveImage'

import {
  formatMfc2027TravellersLabel,
  getMfc2027WeTravelUrl,
  getMfc2027WhatsAppUrl,
  MFC2027_CALENDLY_URL,
  MFC2027_CAMPAIGN_NAME,
  MFC2027_CTA_BOOK_CALL,
  MFC2027_CTA_VIEW_FULL_PROGRAMME,
  MFC2027_CTA_WHATSAPP,
  MFC2027_DURATION_DETAIL,
  MFC2027_LANDING_PATH,
  MFC2027_PRICE_FROM_DISPLAY,
  MFC2027_SESSION_KEY,
  type Mfc2027SessionData,
} from './mfc2027-campaign'
import { MFC2027_RESULT_CONNECT, MFC2027_RESULT_DISCOVER } from './mfc2027-images'

function subscribeSession() {
  return () => {}
}

function getSessionRaw(): string | null {
  try {
    return sessionStorage.getItem(MFC2027_SESSION_KEY)
  } catch {
    return null
  }
}

function getServerSessionRaw(): string | null {
  return null
}

function parseSession(raw: string | null): Mfc2027SessionData | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    const record = parsed as Record<string, unknown>
    const travelTiming = typeof record.travelTiming === 'string' ? record.travelTiming.trim() : ''
    const groupSize = typeof record.groupSize === 'string' ? record.groupSize.trim() : ''
    const leadId = typeof record.leadId === 'string' ? record.leadId.trim() : ''
    const firstName = typeof record.firstName === 'string' ? record.firstName.trim() : ''
    if (!travelTiming && !groupSize && !leadId) return null
    return { travelTiming, groupSize, leadId, firstName }
  } catch {
    return null
  }
}

function SuccessCheckIcon() {
  return (
    <svg viewBox="0 0 20 20" width="22" height="22" aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M16.03 5.47a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L3.97 9.03a.75.75 0 0 1 1.06-1.06l3.22 3.22 6.72-6.72a.75.75 0 0 1 1.06 0Z"
      />
    </svg>
  )
}

function EnquirySummary({
  session,
  className,
}: {
  session: Mfc2027SessionData | null
  className: string
}) {
  if (!session?.travelTiming && !session?.groupSize) return null
  return (
    <aside className={`mfc2027-enquiry-summary ${className}`.trim()} aria-label="Your enquiry">
      <p className="mfc2027-enquiry-summary__kicker">Your enquiry</p>
      <h2>{MFC2027_CAMPAIGN_NAME}</h2>
      <dl>
        <div>
          <dt>Duration</dt>
          <dd>{MFC2027_DURATION_DETAIL}</dd>
        </div>
        {session.travelTiming ? (
          <div>
            <dt>Travel period</dt>
            <dd>{session.travelTiming}</dd>
          </div>
        ) : null}
        {session.groupSize ? (
          <div>
            <dt>Travellers</dt>
            <dd>{formatMfc2027TravellersLabel(session.groupSize)}</dd>
          </div>
        ) : null}
      </dl>
    </aside>
  )
}

export function Mfc2027Result() {
  const raw = useSyncExternalStore(subscribeSession, getSessionRaw, getServerSessionRaw)
  const session = parseSession(raw)
  const resultViewTrackedRef = useRef(false)
  const firstName = session?.firstName?.trim()

  useEffect(() => {
    if (resultViewTrackedRef.current) return
    resultViewTrackedRef.current = true
    trackMfc2027ResultView({
      travel_timing: session?.travelTiming,
      group_size: session?.groupSize,
    })
  }, [session?.travelTiming, session?.groupSize])

  return (
    <div className="mfc2027-result-page">
      <header className="mfc2027-result-topbar">
        <div className="mfc2027-result-topbar-inner">
          <ManuVolunteerBrandLogo tone="gold" />
          <p className="mfc2027-result-topbar-label">{MFC2027_CAMPAIGN_NAME}</p>
        </div>
      </header>

      <section className="mfc2027-result-confirm" aria-labelledby="mfc2027-result-title">
        <div className="mfc2027-result-success" aria-hidden="true">
          <SuccessCheckIcon />
        </div>
        <h1 id="mfc2027-result-title" className="mfc2027-result-title">
          Your Amazon adventure starts here.
        </h1>
        <p className="mfc2027-result-thanks">
          {firstName ? `Thank you, ${firstName}. We’ve received your enquiry.` : 'We’ve received your enquiry.'}
        </p>
        <p className="mfc2027-result-support">
          We’re also sending the programme link to your inbox, so you can come back to it whenever
          you’re ready.
        </p>
      </section>

      <section className="mfc2027-result-next" aria-label="Next steps">
        <div className="mfc2027-result-modules">
          <article className="mfc2027-result-module mfc2027-result-module--discover">
            <div className="mfc2027-result-module__media mfc2027-media-frame">
              <WonderJourneyCardImage
                image={MFC2027_RESULT_DISCOVER}
                className="mfc2027-fill-img"
                sizes="(min-width: 900px) 42vw, 100vw"
              />
            </div>
            <h2 className="mfc2027-result-module__title">Explore the full programme.</h2>
            <p className="mfc2027-result-module__body">
              Discover the itinerary, conservation activities, inclusions and available departures.
            </p>
            <EnquirySummary session={session} className="mfc2027-enquiry-summary--desktop" />
            <p className="mfc2027-result-price">{MFC2027_PRICE_FROM_DISPLAY} per person</p>
            <button
              type="button"
              className="mfc2027-btn mfc2027-btn--block"
              onClick={() => openMfc2027WeTravelBooking(null, getMfc2027WeTravelUrl())}
            >
              {MFC2027_CTA_VIEW_FULL_PROGRAMME}
            </button>
          </article>

          <article className="mfc2027-result-module mfc2027-result-module--connect">
            <div className="mfc2027-result-module__media mfc2027-media-frame">
              <WonderJourneyCardImage
                image={MFC2027_RESULT_CONNECT}
                className="mfc2027-fill-img"
                sizes="(min-width: 900px) 42vw, 100vw"
              />
            </div>
            <h2 className="mfc2027-result-module__title">Let’s connect</h2>
            <p className="mfc2027-connect-copy">Have a question about Manu? Talk to our team.</p>
            <div className="mfc2027-connect-actions">
              <div className="mfc2027-connect-row">
                <div>
                  <h3>Chat on WhatsApp</h3>
                  <p>Ask us a quick question.</p>
                </div>
                <a
                  className="mfc2027-text-link mfc2027-text-link--chevron"
                  href={getMfc2027WhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => {
                    event.preventDefault()
                    openMfc2027WhatsApp(getMfc2027WhatsAppUrl())
                  }}
                >
                  {MFC2027_CTA_WHATSAPP}
                </a>
              </div>
              <div className="mfc2027-connect-divider" />
              <div className="mfc2027-connect-row">
                <div>
                  <h3>Book a call</h3>
                  <p>Talk through your plans in a 15-minute call.</p>
                </div>
                <button
                  type="button"
                  className="mfc2027-text-link mfc2027-text-link--chevron"
                  onClick={() => openMfc2027Calendly(MFC2027_CALENDLY_URL)}
                >
                  {MFC2027_CTA_BOOK_CALL}
                </button>
              </div>
            </div>
          </article>
        </div>

        <div className="mfc2027-container" style={{ marginTop: 24 }}>
          <EnquirySummary session={session} className="mfc2027-enquiry-summary--mobile mfc2027-enquiry-summary--standalone" />
        </div>
      </section>

      <nav className="mfc2027-result-back-nav" aria-label="Campaign navigation">
        <div className="mfc2027-container">
          <Link href={MFC2027_LANDING_PATH} className="mfc2027-text-link">
            Back to Manu Field Crew
          </Link>
        </div>
      </nav>
    </div>
  )
}
