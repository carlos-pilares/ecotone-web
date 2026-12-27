'use client'

import { useEffect, useRef, useState } from 'react'

import { HighlightGroup } from '@/components/ds/HighlightGroup'
import { ScrollCue } from '@/components/ds/ScrollCue'
import { EcotoneButtonLink } from '@/components/ui/EcotoneButton'
import { DS_ROUTES } from '@/lib/ds/routes'

import './ds.css'

export function ImmersiveVideo({
  eyebrow = 'MANU BIOSPHERE RESERVE & CAMANTI · CUSCO, PERÚ',
  titleLead = 'The forest',
  titleContinuation = 'is waiting for you.',
  description = 'Immersive all-inclusive experiences in the most biodiverse ecosystems on Earth. All-inclusive from Cusco.',
  poster = '/wonder-beyond-the-wonder/hero/desktop.webp',
  videoSrc = '/home/hero.mp4',
}: {
  eyebrow?: string
  titleLead?: string
  titleContinuation?: string
  description?: string
  poster?: string
  videoSrc?: string
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(media.matches)
    const onChange = () => setReducedMotion(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video || reducedMotion) return
    video.muted = true
    const sync = () => setPlaying(!video.paused)
    video.addEventListener('play', sync)
    video.addEventListener('pause', sync)
    const play = video.play()
    if (play) {
      play.then(sync).catch(() => setPlaying(false))
    }
    return () => {
      video.removeEventListener('play', sync)
      video.removeEventListener('pause', sync)
    }
  }, [reducedMotion])

  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      void video.play().then(() => setPlaying(true))
    } else {
      video.pause()
      setPlaying(false)
    }
  }

  return (
    <section className="ds-hero">
      {reducedMotion ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="ds-hero__media" src={poster} alt="" />
      ) : (
        <video
          ref={videoRef}
          className="ds-hero__media"
          src={videoSrc}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
        />
      )}
      <div className="ds-hero__scrim" />
      <div className="ds-hero__copy">
        <p className="ds-hero__eyebrow">{eyebrow}</p>
        <h1 className="ds-hero__title">
          <span>{titleLead}</span>
          <span>{titleContinuation}</span>
        </h1>
        <p className="ds-hero__desc">{description}</p>
        <HighlightGroup tone="dark" items={['3 Routes', '~10 Experiences', 'Max 8 per group', 'All inclusive']} />
        <div className="ds-hero__actions">
          <EcotoneButtonLink href={DS_ROUTES.experiences}>Explore experiences</EcotoneButtonLink>
          <a className="ds-hero__travel" href={DS_ROUTES.about}>
            Travel with us
          </a>
        </div>
      </div>
      {!reducedMotion ? (
        <button type="button" className="ds-hero__playback" onClick={toggle}>
          {playing ? 'Pause video' : 'Play video'}
        </button>
      ) : null}
      <ScrollCue tone="dark" placement="overlay" />
    </section>
  )
}
