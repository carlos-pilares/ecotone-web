'use client'

import Link from 'next/link'
import { useEffect, useRef, useSyncExternalStore } from 'react'

import {
  openMfc2027Calendly,
  openMfc2027WeTravelBooking,
  trackMfc2027ResultView,
} from '@/lib/trackMfc2027Analytics'

import { ManuVolunteerBrandLogo } from '../manu-conservation-volunteer/ManuVolunteerBrandLogo'
import { WonderJourneyCardImage } from '../wonder-beyond-the-wonder/WonderResponsiveImage'

import {
  getMfc2027WeTravelUrl,
  MFC2027_CALENDLY_URL,
  MFC2027_CAMPAIGN_NAME,
  MFC2027_CTA_BOOK_CALL,
  MFC2027_CTA_VIEW_FULL_PROGRAMME,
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
    if (!travelTiming && !groupSize && !leadId) return null
    return { travelTiming, groupSize, leadId }
  } catch {
    return null
  }
}

function RequestCheckIcon() {
  return (
    <svg className="mfc2027-result-check" viewBox="0 0 20 20" aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M16.03 5.47a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L3.97 9.03a.75.75 0 0 1 1.06-1.06l3.22 3.22 6.72-6.72a.75.75 0 0 1 1.06 0Z"
      />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg className="mfc2027-result-clock" viewBox="0 0 20 20" aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M10 1.75a8.25 8.25 0 1 0 0 16.5 8.25 8.25 0 0 0 0-16.5ZM2.5 10a7.5 7.5 0 1 1 15 0 7.5 7.5 0 0 1-15 0Zm7.75-4a.75.75 0 0 0-1.5 0v4.25c0 .2.08.39.22.53l2.5 2.5a.75.75 0 1 0 1.06-1.06l-2.28-2.28V6Z"
      />
    </svg>
  )
}

function EnvelopeIcon() {
  return (
    <svg className="mfc2027-result-envelope" viewBox="0 0 20 20" aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M2.75 4.5A1.75 1.75 0 0 0 1 6.25v7.5c0 .966.784 1.75 1.75 1.75h14.5A1.75 1.75 0 0 0 19 13.75v-7.5A1.75 1.75 0 0 0 17.25 4.5H2.75Zm-.25 2.04 6.84 4.56a1.75 1.75 0 0 0 1.92 0l6.84-4.56v7.21a.25.25 0 0 1-.25.25H2.75a.25.25 0 0 1-.25-.25V6.54Zm.58-1.29h13.84L10.7 9.64a.25.25 0 0 1-.27 0L3.08 5.25Z"
      />
    </svg>
  )
}

export function Mfc2027Result() {
  const raw = useSyncExternalStore(subscribeSession, getSessionRaw, getServerSessionRaw)
  const session = parseSession(raw)
  const resultViewTrackedRef = useRef(false)

  useEffect(() => {
    if (resultViewTrackedRef.current) return
    resultViewTrackedRef.current = true
    trackMfc2027ResultView({
      travel_timing: session?.travelTiming,
      group_size: session?.groupSize,
    })
  }, [session?.travelTiming, session?.groupSize])

  return (
    <div className="mcv-page mfc2027-result-page">
      <header className="mfc2027-result-topbar">
        <div className="mcv-container mfc2027-result-topbar-inner">
          <ManuVolunteerBrandLogo />
          <p className="mfc2027-result-topbar-label">{MFC2027_CAMPAIGN_NAME}</p>
        </div>
      </header>

      <section className="mfc2027-result-confirm" aria-labelledby="mfc2027-result-title">
        <div className="mcv-container mfc2027-result-confirm-inner">
          <p className="mfc2027-result-eyebrow">
            <RequestCheckIcon />
            <span>Request received</span>
          </p>
          <h1 id="mfc2027-result-title" className="mfc2027-result-title">
            <span className="mfc2027-result-title__line">Your Amazon adventure</span>
            <span className="mfc2027-result-title__line mfc2027-result-title__line--accent">
              starts here.
            </span>
          </h1>
          <p className="mfc2027-result-support">
            Thanks for your interest in Manu Field Crew 2027. Your next step is to explore the full
            programme and discover what four weeks in Manu could look like.
          </p>
        </div>
      </section>

      <section className="mfc2027-result-next" aria-label="Next steps">
        <div className="mcv-container">
          <div className="mfc2027-result-modules">
            <article className="mfc2027-result-module">
              <div className="mfc2027-result-module__media mfc2027-media-frame">
                <WonderJourneyCardImage
                  image={MFC2027_RESULT_DISCOVER}
                  className="mfc2027-fill-img"
                  sizes="(min-width: 900px) 42vw, 100vw"
                />
              </div>
              <p className="mfc2027-result-module__eyebrow">01 — Discover</p>
              <h2 className="mfc2027-result-module__title">Explore the full programme.</h2>
              <p className="mfc2027-result-module__body">
                Discover the day-by-day itinerary, conservation activities, accommodation,
                inclusions and available departures.
              </p>
              <p className="mfc2027-result-module__price">
                {MFC2027_PRICE_FROM_DISPLAY} per person
              </p>
              <button
                type="button"
                className="mcv-cta mcv-cta--prominent mfc2027-result-module__cta"
                onClick={() => openMfc2027WeTravelBooking(null, getMfc2027WeTravelUrl())}
              >
                {MFC2027_CTA_VIEW_FULL_PROGRAMME}
              </button>
            </article>

            <article className="mfc2027-result-module">
              <div className="mfc2027-result-module__media mfc2027-media-frame">
                <WonderJourneyCardImage
                  image={MFC2027_RESULT_CONNECT}
                  className="mfc2027-fill-img"
                  sizes="(min-width: 900px) 42vw, 100vw"
                />
              </div>
              <p className="mfc2027-result-module__eyebrow">02 — Connect</p>
              <h2 className="mfc2027-result-module__title">Let&apos;s talk about Manu.</h2>
              <p className="mfc2027-result-module__body">
                Already explored the programme? Meet our team, discuss your plans and resolve any
                remaining questions before booking.
              </p>
              <p className="mfc2027-result-module__meta">
                <ClockIcon />
                <span>15 minutes · No obligation</span>
              </p>
              <button
                type="button"
                className="mfc2027-cta-outline mfc2027-result-module__cta"
                onClick={() => openMfc2027Calendly(MFC2027_CALENDLY_URL)}
              >
                {MFC2027_CTA_BOOK_CALL}
              </button>
            </article>
          </div>

          <div className="mfc2027-result-inbox">
            <EnvelopeIcon />
            <div className="mfc2027-result-inbox__copy">
              <p className="mfc2027-result-inbox__title">Check your inbox.</p>
              <p className="mfc2027-result-inbox__body">
                We&apos;re also sending you the programme link by email, so you can come back to it
                whenever you&apos;re ready.
              </p>
            </div>
          </div>
        </div>
      </section>

      <nav className="mfc2027-result-back-nav" aria-label="Campaign navigation">
        <div className="mcv-container">
          <Link href={MFC2027_LANDING_PATH} className="mfc2027-result-back">
            Back to Manu Field Crew →
          </Link>
        </div>
      </nav>
    </div>
  )
}
