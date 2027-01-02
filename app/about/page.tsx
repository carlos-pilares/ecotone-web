import type { Metadata } from 'next'

import { AboutPageView } from '@/components/v2/AboutPageView'
import { getAboutPage } from '@/lib/getAboutPage'
import { absoluteUrl } from '@/lib/siteUrl'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getAboutPage()
  const { seo } = page
  const canonical = absoluteUrl('/about')
  return {
    title: seo.title,
    description: seo.description,
    robots: seo.noIndex ? { index: false, follow: false } : undefined,
    alternates: { canonical },
    openGraph: seo.ogImageUrl
      ? {
          title: seo.title,
          description: seo.description,
          url: canonical,
          images: [{ url: seo.ogImageUrl }],
        }
      : { title: seo.title, description: seo.description, url: canonical },
  }
}

export default function AboutPage() {
  return <AboutPageView />
}
