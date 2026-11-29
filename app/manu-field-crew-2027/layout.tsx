import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { preload } from 'react-dom'

import { MetaPixel } from '@/components/MetaPixel'
import { absoluteUrl } from '@/lib/siteUrl'

import { ManuVolunteerCampaignFooter } from '../manu-conservation-volunteer/ManuVolunteerCampaignFooter'

import '../site-footer.css'
import '../manu-conservation-volunteer/manu-volunteer.css'
import '../manu-conservation-volunteer/mcv-result.css'
import './mfc2027.css'

const TITLE = 'Manu Field Crew 2027 | Ecotone Conservation Volunteer'
const DESCRIPTION =
  'Join the Manu Field Crew in 2027. Four weeks of conservation fieldwork at the Manu Learning Centre with fixed Monday departures. Book your place on WeTravel.'
const CANONICAL = absoluteUrl('/manu-field-crew-2027')
/** Hero D photography — Open Graph preview (absolute via metadataBase). */
const OG_IMAGE = absoluteUrl('/manu-conservation-volunteer/field-data/desktop.webp')

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: true, follow: true },
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    type: 'website',
    images: [
      {
        url: OG_IMAGE,
        width: 1600,
        height: 1067,
        alt: 'Conservation team recording field observations in the rainforest',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
}

export default function ManuFieldCrew2027Layout({ children }: { children: ReactNode }) {
  // LCP: Hero Variant D uses field-data. Preload responsive AVIF early.
  preload('/manu-conservation-volunteer/field-data/tablet.avif', {
    as: 'image',
    type: 'image/avif',
    imageSrcSet:
      '/manu-conservation-volunteer/field-data/mobile.avif 800w, /manu-conservation-volunteer/field-data/tablet.avif 1200w, /manu-conservation-volunteer/field-data/desktop.avif 1600w',
    imageSizes: '(min-width: 900px) 50vw, 100vw',
    fetchPriority: 'high',
  })

  return (
    <div className="mcv-root mfc2027-root">
      {children}
      <ManuVolunteerCampaignFooter />
      <MetaPixel />
    </div>
  )
}
