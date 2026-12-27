import { PartnerLogoArtwork, type PartnerLogo } from '@/components/ds/PartnerLogoArtwork'

import './ds.css'

const DESKTOP_ROWS = [6, 5, 5] as const

function desktopRows(partners: PartnerLogo[]) {
  const rows: PartnerLogo[][] = []
  let index = 0
  for (const count of DESKTOP_ROWS) {
    rows.push(partners.slice(index, index + count))
    index += count
  }
  if (index < partners.length) rows.push(partners.slice(index))
  return rows.filter((row) => row.length > 0)
}

export function LogoGrid({ partners }: { partners: PartnerLogo[] }) {
  return (
    <div className="ds-logo-grid">
      {desktopRows(partners).map((row) => (
        <ul key={row.map((partner) => partner.name).join('-')} className="ds-logo-grid__row">
          {row.map((partner) => (
            <li key={partner.name} className="ds-logo-grid__item">
              <PartnerLogoArtwork partner={partner} />
            </li>
          ))}
        </ul>
      ))}
    </div>
  )
}
