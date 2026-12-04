'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Tracks which overview/day section is in view for the sticky nav active state.
 * Hero (#top) is intentionally excluded — Overview is the first nav target.
 */
export function useActiveDayId(sectionIds: string[], fallbackId = 'overview') {
  const [activeDayId, setActiveDayId] = useState(fallbackId)
  const activeRef = useRef(activeDayId)

  useEffect(() => {
    activeRef.current = activeDayId
  }, [activeDayId])

  useEffect(() => {
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (sections.length === 0) return

    const update = () => {
      const stickyTop =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--anchor-offset'),
        ) || 120
      const probe = stickyTop + window.innerHeight * 0.25
      let best = activeRef.current
      let bestDist = Number.POSITIVE_INFINITY
      for (const section of sections) {
        const rect = section.getBoundingClientRect()
        if (rect.bottom <= stickyTop || rect.top >= window.innerHeight) continue
        const mid = (rect.top + rect.bottom) / 2
        const dist = Math.abs(mid - probe)
        if (dist < bestDist) {
          bestDist = dist
          best = section.id
        }
      }
      if (best && best !== activeRef.current) {
        activeRef.current = best
        setActiveDayId(best)
      }
    }

    update()
    const io = new IntersectionObserver(update, {
      threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
    })
    sections.forEach((s) => io.observe(s))
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [sectionIds])

  return activeDayId
}
