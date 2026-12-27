import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import '@/components/ds/ds.css'
import './preview.css'

export const metadata: Metadata = {
  title: 'Ecotone Design System preview',
  robots: { index: false, follow: false },
}

export default function DesignSystemLayout({ children }: { children: ReactNode }) {
  return children
}
