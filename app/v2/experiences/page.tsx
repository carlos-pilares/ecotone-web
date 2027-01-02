import type { Metadata } from 'next'

import { ExperiencesPageView } from '@/components/v2/ExperiencesPageView'

export const metadata: Metadata = {
  title: 'Experiences v2 preview · Ecotone',
  description: 'Visual review of the Ecotone 2.0 Experiences listing.',
  robots: { index: false, follow: false },
}

export default function ExperiencesV2Page() {
  return <ExperiencesPageView />
}
