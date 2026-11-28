import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ExperiencePageChromeClient } from '@/components/ExperiencePageChromeClient'
import { EcotoneV2Client } from '@/components/EcotoneV2Client'
import { ExperienceDetailView } from '@/components/experience-detail/ExperienceDetailView'
import { InPageNavDrawerClient } from '@/components/shared/InPageNavDrawerClient'
import { IsotipoDefs } from '@/components/IsotipoDefs'
import { SiteFooter } from '@/components/SiteFooter'
import { getSiteSettingsShell } from '@/lib/getSiteSettingsShell'
import { resolveHeaderLogoDarkUrl } from '@/lib/headerLogoPublic'
import {
  getExperienceDetailPage,
  getExperienceDetailSlugs,
} from '@/lib/getExperienceDetailPage'

import '@/components/shared/in-page-nav.css'
import '../../experience-surface.css'
import '../../detail-demo/experience-detail.css'

export const revalidate = 60
export const dynamicParams = true

type PageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const slugs = await getExperienceDetailSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const doc = await getExperienceDetailPage(slug)
  if (!doc) return { title: 'Detailed itinerary · Ecotone' }
  return {
    title: `${doc.experienceName} — Detailed itinerary · Ecotone`,
    description:
      doc.intro ||
      doc.tagline ||
      `Day-by-day itinerary for ${doc.experienceName}.`,
  }
}

/**
 * Public Experience Detail page.
 * Resolves by mother Experience slug + linked experienceDetailPage composition.
 */
export default async function ExperienceDetailPageRoute({ params }: PageProps) {
  const { slug } = await params
  const doc = await getExperienceDetailPage(slug)
  if (!doc) notFound()

  const shell = await getSiteSettingsShell()
  const rawHome = (shell.homePath || '/').trim()
  const logoHref = /^https?:\/\//i.test(rawHome)
    ? rawHome
    : rawHome.startsWith('/')
      ? rawHome
      : `/${rawHome}`
  const brandLogo = {
    src: resolveHeaderLogoDarkUrl(shell.headerLogoDarkUrl),
    href: logoHref,
  }

  return (
    <EcotoneV2Client solidMainNav>
      <IsotipoDefs />
      <div id="ecotone-experience-root" className="xed-detail-demo-no-global-header">
        <ExperienceDetailView doc={doc} brandLogo={brandLogo} />
      </div>
      <ExperiencePageChromeClient />
      <InPageNavDrawerClient />
      <SiteFooter />
    </EcotoneV2Client>
  )
}
