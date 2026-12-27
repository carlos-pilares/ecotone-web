import { LogoGrid } from '@/components/ds/LogoGrid'
import type { PartnerLogo } from '@/components/ds/PartnerLogoArtwork'

import './ds.css'

export function PartnersSection({ partners }: { partners: PartnerLogo[] }) {
  return (
    <section className="ds-partners">
      <p className="ds-eyebrow">PARTNERS & CERTIFICATIONS</p>
      <LogoGrid partners={partners} />
    </section>
  )
}
