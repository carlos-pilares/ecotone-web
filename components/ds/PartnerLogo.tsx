import { PartnerLogoArtwork, type PartnerLogo as PartnerLogoData } from '@/components/ds/PartnerLogoArtwork'

import './ds.css'

export function PartnerLogo({
  name = 'Partner name',
  partner,
}: {
  name?: string
  partner?: PartnerLogoData
}) {
  return (
    <div className="ds-partner-logo-slot">
      {partner ? <PartnerLogoArtwork partner={partner} /> : <p className="ds-partner-logo-slot__name">{name}</p>}
    </div>
  )
}
