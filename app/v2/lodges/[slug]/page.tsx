import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { EcotoneV2Client } from '@/components/EcotoneV2Client'
import { IsotipoDefs } from '@/components/IsotipoDefs'
import { SiteHeader } from '@/components/SiteHeader'
import { LodgeDetailView } from '@/components/v2/LodgeDetailView'
import { LODGE_DETAILS } from '@/lib/v2/lodges'
import { loadLodgeExperiences } from '@/lib/v2/loadLodgeExperiences'

import '@/components/ds/ds.css'
import './lodge-v2.css'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const lodge = LODGE_DETAILS[slug]
  return {
    title: lodge ? `${lodge.name} v2 preview · Ecotone` : 'Lodge v2 preview · Ecotone',
    description: 'Visual review of the Ecotone 2.0 lodge detail page.',
    robots: { index: false, follow: false },
  }
}

export default async function LodgeDetailV2Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const lodge = LODGE_DETAILS[slug]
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
