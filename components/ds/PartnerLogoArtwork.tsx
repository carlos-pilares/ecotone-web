import './ds.css'

export type PartnerLogoCrop = 'herpiro' | 'protegeme'
export type PartnerLogoState = 'default' | 'hover' | 'touch'

export type PartnerLogo = {
  name: string
  src: string
  width: number
  height: number
  crop?: PartnerLogoCrop
  flipY?: boolean
}

export function PartnerLogoArtwork({
  partner,
  state = 'default',
}: {
  partner: PartnerLogo
  state?: PartnerLogoState
}) {
  return (
    <div className={['ds-partner-logo', state !== 'default' ? `ds-partner-logo--${state}` : ''].filter(Boolean).join(' ')}>
      <div
        className={[
          'ds-partner-logo__artwork',
          partner.crop ? `ds-partner-logo__artwork--${partner.crop}` : '',
          partner.flipY ? 'ds-partner-logo__artwork--flip-y' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={{ width: partner.width, height: partner.height }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={partner.src} alt={partner.name} width={partner.width} height={partner.height} />
      </div>
    </div>
  )
}
