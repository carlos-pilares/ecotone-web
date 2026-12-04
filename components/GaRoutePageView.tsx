'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { isInternalReviewPrototypePath } from '@/lib/analytics'
import { trackRoutePageView } from '@/lib/gaPageView'

/**
 * Sends one GA4 page_view per real document route (Next.js pathname change).
 * Ignores modal History API query updates because pathname is unchanged.
 * Skips unlisted internal-review prototypes (e.g. Conservation Season demo).
 */
export function GaRoutePageView() {
  const pathname = usePathname() ?? '/'
  const trackedPathRef = useRef<string | null>(null)

  useEffect(() => {
    if (trackedPathRef.current === pathname) return
    trackedPathRef.current = pathname
    if (isInternalReviewPrototypePath(pathname)) return
    trackRoutePageView(pathname)
  }, [pathname])

  return null
}
