import type { Metadata } from 'next'

import { AboutPageView } from '@/components/v2/AboutPageView'

export const metadata: Metadata = {
  title: 'About us v2 preview · Ecotone',
  description: 'Visual review of the Ecotone 2.0 About us page.',
  robots: { index: false, follow: false },
}

export default function AboutV2Page() {
  return <AboutPageView />
}
