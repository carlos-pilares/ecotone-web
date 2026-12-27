import './ds.css'

export function OvernightStay({
  label = 'TONIGHT’S STAY · NIGHT 2',
  lodgeName = 'Soqtapata Lodge',
  imageUrl = '/ds/lodge/soqtapata.jpg',
  imageAlt = 'Soqtapata Lodge',
}: {
  label?: string
  lodgeName?: string
  imageUrl?: string
  imageAlt?: string
}) {
  return (
    <article className="ds-overnight">
      <div className="ds-overnight__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={imageAlt} loading="lazy" width={224} height={168} />
      </div>
      <div className="ds-overnight__copy">
        <p className="ds-overnight__label">{label}</p>
        <p className="ds-overnight__name">{lodgeName}</p>
      </div>
    </article>
  )
}
