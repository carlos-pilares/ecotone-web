import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { EcotoneV2Client } from '@/components/EcotoneV2Client'
import { IsotipoDefs } from '@/components/IsotipoDefs'
import { SiteHeader } from '@/components/SiteHeader'
import { LodgeDetailView } from '@/components/v2/LodgeDetailView'
import { loadLodgeExperiences } from '@/lib/v2/loadLodgeExperiences'
import {
  V2_PUBLIC_LODGE_SLUGS,
  buildPublicLodgeMetadata,
  resolvePublicLodge,
} from '@/lib/v2/publicLodges'

import '@/components/ds/ds.css'
import '@/app/v2/lodges/[slug]/lodge-v2.css'

export function generateStaticParams() {
  return Object.keys(V2_PUBLIC_LODGE_SLUGS).map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  return buildPublicLodgeMetadata(slug)
}

export default async function LodgePageBySlug({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const lodge = resolvePublicLodge(slug)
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
