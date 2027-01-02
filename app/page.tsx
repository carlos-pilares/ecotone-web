import type { Metadata } from 'next'

import { HomePageView } from '@/components/v2/HomePageView'
import { defaultHomePageDoc } from '@/lib/homePageDefaults'
import { getHomePage } from '@/lib/getHomePage'
import { absoluteUrl } from '@/lib/siteUrl'

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHomePage()
  const s = { ...defaultHomePageDoc.seo, ...home.seo }
  const title = s.title?.trim() || undefined
  const description = s.description?.trim() || undefined
  const images = s.ogImageUrl?.trim() ? [{ url: s.ogImageUrl.trim() }] : undefined
  const canonical = absoluteUrl('/')
  return {
    title,
    description,
    robots: s.noIndex ? { index: false, follow: false } : undefined,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      ...(images ? { images } : {}),
    },
  }
}

export default function Home() {
  return <HomePageView />
}
