import type { Metadata } from 'next'

import { Mfc2027Result } from '../Mfc2027Result'

export const metadata: Metadata = {
  title: 'Request received | Manu Field Crew 2027',
  description:
    'Explore the full Manu Field Crew programme and meet the team to plan your 2027 adventure.',
  robots: { index: false, follow: false },
}

export default function ManuFieldCrew2027ResultPage() {
  return (
    <main>
      <Mfc2027Result />
    </main>
  )
}
