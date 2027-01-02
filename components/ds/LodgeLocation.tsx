import { FeatureItem } from '@/components/ds/FeatureItem'
import { SectionOpening } from '@/components/ds/SectionOpening'
import { IconExternal } from '@/components/ds/icons'
import { V2Picture } from '@/lib/v2/picture'

import './ds.css'

export function LodgeLocation({
  eyebrow = 'LOCATION & ACCESS',
  headline = 'Far from the ordinary',
  lede = 'Where the Tropical Andes descend towards the Amazon — a lodge within the Soqtapata conservation reserve.',
  mapUrl = '/ds/lodge/map/regional.jpg',
  mapBase,
  mapAlt = 'Regional map of Cusco, Camanti and Soqtapata',
  mapsHref,
  arrivalUrl = '/ds/lodge/arrival.jpg',
  arrivalBase,
  arrivalAlt = 'Arrival into the reserve',
  arrivalLead = 'A different kind of arrival.',
  arrivalBody = 'Journey from Cusco into the Tropical Andes, before entering the reserve on foot.',
  steps = [
    { title: 'Approx. 4.5 hours from Cusco', body: 'Road journey to Camanti', icon: '/ds/icons/4x4.svg' },
    { title: '45-minute forest walk', body: 'Guided access to the lodge', icon: '/ds/icons/hiker.svg' },
  ],
}: {
  eyebrow?: string
  headline?: string
  lede?: string
  mapUrl?: string
  mapBase?: string
  mapAlt?: string
  mapsHref?: string
  arrivalUrl?: string
  arrivalBase?: string
  arrivalAlt?: string
  arrivalLead?: string
  arrivalBody?: string
  steps?: { title: string; body: string; icon: string }[]
}) {
  return (
    <section className="ds-section ds-lodge-location">
      <div className="ds-section__inner">
        <SectionOpening eyebrow={eyebrow} headline={headline} lede={lede} />
        <div className="ds-lodge-location__layout">
          <div className="ds-lodge-location__map">
            {mapBase ? (
              <V2Picture base={mapBase} alt={mapAlt} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mapUrl} alt={mapAlt} />
            )}
            {mapsHref ? (
              <a className="ds-lodge-location__maps" href={mapsHref} target="_blank" rel="noopener noreferrer">
                <span>Open in Google Maps</span>
                <span className="ds-lodge-location__maps-icon" aria-hidden="true">
                  <IconExternal />
                </span>
              </a>
            ) : null}
          </div>
          <div className="ds-lodge-location__arrival">
            <figure>
              {arrivalBase ? (
                <V2Picture base={arrivalBase} alt={arrivalAlt} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={arrivalUrl} alt={arrivalAlt} />
              )}
              <figcaption>
                <strong>{arrivalLead}</strong> {arrivalBody}
              </figcaption>
            </figure>
            {steps.map((step) => (
              <FeatureItem
                key={step.title}
                layout="list"
                title={step.title}
                body={step.body}
                icon={
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={step.icon} alt="" width={32} height={32} />
                }
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
