'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

import { captureAttribution } from '@/lib/attribution'

/** Records UTM / click-ID parameters on landing and on each client-side navigation. Renders nothing. */
export function AttributionCapture() {
  const pathname = usePathname()
  useEffect(() => {
    captureAttribution()
  }, [pathname])
  return null
}
