import { FeatureItem } from '@/components/ds/FeatureItem'
import { SectionOpening } from '@/components/ds/SectionOpening'
import { IconChevronRightWhite } from '@/components/ds/icons'

import './ds.css'

export function LodgeLocation() {
  return (
    <section className="ds-section ds-lodge-location">
      <div className="ds-section__inner">
        <SectionOpening
          eyebrow="LOCATION & ACCESS"
          headline="Far from the ordinary"
          lede="Where the Tropical Andes descend towards the Amazon — a lodge within the Soqtapata conservation reserve."
        />
        <div className="ds-lodge-location__layout">
          <div className="ds-lodge-location__map">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ds/lodge/map/regional.jpg" alt="Regional map of Cusco, Camanti and Soqtapata" />
            <button type="button" className="ds-lodge-location__maps">
              <span>Open in Google Maps</span>
              <span className="ds-lodge-location__maps-icon" aria-hidden="true">
                <IconChevronRightWhite />
              </span>
            </button>
          </div>
          <div className="ds-lodge-location__arrival">
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/ds/lodge/arrival.jpg" alt="Arrival into the reserve" />
              <figcaption>
                <strong>A different kind of arrival.</strong> Journey from Cusco into the Tropical Andes, before entering
                the reserve on foot.
              </figcaption>
            </figure>
            <FeatureItem
              layout="list"
              title="Approx. 4.5 hours from Cusco"
              body="Road journey to Camanti"
              icon={
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/ds/icons/4x4.svg" alt="" width={32} height={32} />
              }
            />
            <FeatureItem
              layout="list"
              title="45-minute forest walk"
              body="Guided access to the lodge"
              icon={
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/ds/icons/hiker.svg" alt="" width={32} height={32} />
              }
            />
          </div>
        </div>
      </div>
    </section>
  )
}
