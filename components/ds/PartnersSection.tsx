import { LogoGrid } from '@/components/ds/LogoGrid'
import type { PartnerLogo } from '@/components/ds/PartnerLogoArtwork'
import { SectionOpening } from '@/components/ds/SectionOpening'

import './ds.css'

const EYEBROW = 'PARTNERS & CERTIFICATIONS'

export function PartnersSection({ partners, headline }: { partners: PartnerLogo[]; headline?: string }) {
  return (
    <section className="ds-partners">
      {headline ? <SectionOpening eyebrow={EYEBROW} headline={headline} /> : <p className="ds-eyebrow">{EYEBROW}</p>}
      <LogoGrid partners={partners} />
    </section>
  )
}
