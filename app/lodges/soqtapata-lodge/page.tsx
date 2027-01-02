import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { EcotoneV2Client } from '@/components/EcotoneV2Client'
import { IsotipoDefs } from '@/components/IsotipoDefs'
import { SiteHeader } from '@/components/SiteHeader'
import { LodgeDetailView } from '@/components/v2/LodgeDetailView'
import { LODGE_SOQTAPATA_PAGE_SLUG } from '@/lib/lodgePageCmsTypes'
import { loadLodgeExperiences } from '@/lib/v2/loadLodgeExperiences'
import { buildPublicLodgeMetadata, resolvePublicLodge } from '@/lib/v2/publicLodges'

import '@/components/ds/ds.css'
import '@/app/v2/lodges/[slug]/lodge-v2.css'

export async function generateMetadata(): Promise<Metadata> {
  return buildPublicLodgeMetadata(LODGE_SOQTAPATA_PAGE_SLUG)
}

export default async function SoqtapataLodgePage() {
  const lodge = resolvePublicLodge(LODGE_SOQTAPATA_PAGE_SLUG)
  if (!lodge) notFound()
  const experiences = await loadLodgeExperiences(lodge.lodgeRef)
  return (
    <EcotoneV2Client solidMainNav>
      <IsotipoDefs />
      <SiteHeader />
      <LodgeDetailView lodge={lodge} experiences={experiences} />
    </EcotoneV2Client>
  )
}
