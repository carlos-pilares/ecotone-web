'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { ExperienceDetailMapLocation } from './types'

type GeoPoint = ExperienceDetailMapLocation & { lat: number; lng: number }

/** OpenFreeMap Liberty — key-free OSM vector tiles via MapLibre. */
export const PROGRAMME_MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty'

function isGeoPoint(loc: ExperienceDetailMapLocation): loc is GeoPoint {
  return (
    typeof loc.lat === 'number' &&
    Number.isFinite(loc.lat) &&
    typeof loc.lng === 'number' &&
    Number.isFinite(loc.lng)
  )
}

function createMarkerElement(marker: string): HTMLDivElement {
  const el = document.createElement('div')
  el.className = 'xed-programme-map-pin'
  el.setAttribute('aria-hidden', 'true')
  el.textContent = marker
  return el
}

/**
 * Interactive MapLibre + OpenFreeMap basemap.
 * Lazy-initialises when scrolled into view. Cooperative gestures avoid scroll hijack.
 */
export function ExperienceProgrammeMapBasemap({
  locations,
  mapTitle,
}: {
  locations: ExperienceDetailMapLocation[]
  mapTitle: string
}) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<import('maplibre-gl').Map | null>(null)
  const markersRef = useRef<import('maplibre-gl').Marker[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const reactId = useId()
  const labelId = `${reactId}-map-label`

  const geoKey = locations
    .filter(isGeoPoint)
    .map((p) => `${p.marker}:${p.lat},${p.lng}`)
    .join('|')

  useEffect(() => {
    const node = containerRef.current
    const geoPoints = locations.filter(isGeoPoint)
    if (!node || geoPoints.length < 2) return

    let cancelled = false
    let observer: IntersectionObserver | null = null
    let resizeObserver: ResizeObserver | null = null

    const mount = async () => {
      if (cancelled || mapRef.current) return
      setStatus('loading')

      try {
        const maplibregl = (await import('maplibre-gl')).default
        await import('maplibre-gl/dist/maplibre-gl.css')
        if (cancelled || !containerRef.current) return

        const bounds = new maplibregl.LngLatBounds()
        geoPoints.forEach((p) => bounds.extend([p.lng, p.lat]))

        const map = new maplibregl.Map({
          container: containerRef.current,
          style: PROGRAMME_MAP_STYLE_URL,
          bounds,
          fitBoundsOptions: {
            padding: { top: 48, bottom: 48, left: 48, right: 48 },
            maxZoom: 10.4,
          },
          attributionControl: {
            compact: true,
          },
          cooperativeGestures: true,
          dragRotate: false,
          pitchWithRotate: false,
          logoPosition: 'bottom-left',
        })

        map.addControl(
          new maplibregl.NavigationControl({
            showCompass: false,
            visualizePitch: false,
          }),
          'top-right',
        )

        mapRef.current = map

        map.on('load', () => {
          if (cancelled) return
          markersRef.current.forEach((m) => m.remove())
          markersRef.current = geoPoints.map((p) => {
            const marker = new maplibregl.Marker({
              element: createMarkerElement(p.marker),
              anchor: 'center',
            })
              .setLngLat([p.lng, p.lat])
              .addTo(map)
            return marker
          })
          setStatus('ready')
          map.resize()
        })

        map.on('error', () => {
          if (!cancelled) setStatus('error')
        })

        resizeObserver = new ResizeObserver(() => {
          map.resize()
        })
        resizeObserver.observe(containerRef.current)
      } catch {
        if (!cancelled) setStatus('error')
      }
    }

    if (typeof IntersectionObserver === 'undefined') {
      void mount()
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            observer?.disconnect()
            observer = null
            void mount()
          }
        },
        { rootMargin: '200px 0px', threshold: 0.05 },
      )
      observer.observe(node)
    }

    return () => {
      cancelled = true
      observer?.disconnect()
      resizeObserver?.disconnect()
      markersRef.current.forEach((m) => m.remove())
      markersRef.current = []
      mapRef.current?.remove()
      mapRef.current = null
    }
  }, [geoKey, locations])

  const geoCount = locations.filter(isGeoPoint).length

  if (geoCount < 2) {
    return (
      <div
        className="xed-programme-map-canvas-wrap xed-programme-map-canvas-wrap--empty"
        role="img"
        aria-label={mapTitle}
      />
    )
  }

  return (
    <div className="xed-programme-map-canvas-wrap">
      <p id={labelId} className="xed-sr-only">
        {mapTitle}. Interactive map. Use zoom controls or hold Ctrl or Command while scrolling
        to zoom.
      </p>
      <div
        ref={containerRef}
        className={[
          'xed-programme-map-canvas',
          'xed-programme-map-canvas--basemap',
          status === 'error' ? 'is-error' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        role="region"
        aria-labelledby={labelId}
        data-map-status={status}
      />
      {status === 'loading' || status === 'idle' ? (
        <div className="xed-programme-map-loading" aria-hidden="true" />
      ) : null}
      {status === 'error' ? (
        <p className="xed-programme-map-error" role="status">
          The map could not be loaded. Please try again later.
        </p>
      ) : null}
    </div>
  )
}
