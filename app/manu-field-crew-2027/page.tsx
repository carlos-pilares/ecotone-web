import { getHomePage } from '@/lib/getHomePage'
import { filterPublishedPartnerDocs } from '@/lib/partnerDocs'

import { Mfc2027PageContent } from './Mfc2027PageContent'

type PageProps = {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function ManuFieldCrew2027Page({ searchParams }: PageProps) {
  const sp = searchParams ? await searchParams : {}
  const heroParam = Array.isArray(sp.hero) ? sp.hero[0] : sp.hero
  // Approved Phase 04A.1 default: Hero Variant D (optional ?hero=a|b|c for QA only).
  const heroVariant =
    heroParam === 'a' || heroParam === 'b' || heroParam === 'c' || heroParam === 'd'
      ? heroParam
      : 'd'

  const home = await getHomePage()
  const partners = filterPublishedPartnerDocs(home.partnersOnHome)

  return (
    <Mfc2027PageContent
      heroVariant={heroVariant}
      partnersBand={{
        eyebrow: home.partnersEyebrow ?? 'Partners & Certifications',
        title: home.partnersTitle ?? home.partnersLabel ?? null,
        body: home.partnersBody ?? null,
        emptyMessage: home.partnersEmptyMessage ?? null,
        partners,
      }}
    />
  )
}
