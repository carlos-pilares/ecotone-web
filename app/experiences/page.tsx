import type { Metadata } from 'next'

import { ExperiencesPageView } from '@/components/v2/ExperiencesPageView'
import { buildAbsoluteSeoMetadata } from '@/lib/buildAbsoluteSeoMetadata'

export const metadata: Metadata = buildAbsoluteSeoMetadata({
  path: '/experiences',
  title: 'Experiences — Ecotone · Cusco, Perú',
  description:
    'Stay, explore and learn across Manu and Camanti. Nature journeys and conservation programmes from Cusco.',
})

export default function ExperiencesPage() {
  return <ExperiencesPageView />
}
