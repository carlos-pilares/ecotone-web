import type { Metadata } from 'next'

import { HomePageView } from '@/components/v2/HomePageView'

export const metadata: Metadata = {
  title: 'Homepage v2 preview · Ecotone',
  description: 'Visual review of the Ecotone 2.0 Homepage.',
  robots: { index: false, follow: false },
}

export default function HomepageV2Page() {
  return <HomePageView />
}
