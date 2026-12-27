import { JourneyCard } from '@/components/ds/JourneyCard'

import './ds.css'

export function LodgeAccommodation() {
  return (
    <section className="ds-section ds-lodge-accommodation">
      <div className="ds-section__inner">
        <p className="ds-eyebrow">WHERE YOU’LL SLEEP</p>
        <h2 className="ds-h2">Accommodation options</h2>
        <p className="ds-body">
          7 rooms total — 1 private cottage and 6 double rooms. All meals, guides, and transport included in every
          experience.
        </p>
        <div className="ds-lodge-accommodation__cards">
          <JourneyCard
            imageUrl="/ds/lodge/rooms/cottage.jpg"
            imageAlt="Private cottage at Soqtapata Lodge"
            images={[
              { src: '/ds/lodge/rooms/cottage.jpg', alt: 'Private cottage at Soqtapata Lodge' },
              { src: '/ds/lodge/soqtapata.jpg', alt: 'Soqtapata Lodge grounds' },
              { src: '/ds/lodge/facilities/terrace.jpg', alt: 'Terrace at Soqtapata Lodge' },
            ]}
            eyebrow="1 cottage · Up to 2 guests"
            title="Private Cottage"
            description="Private bath · Hot shower · Queen bed"
          />
          <JourneyCard
            imageUrl="/ds/lodge/rooms/double.jpg"
            imageAlt="Double room at Soqtapata Lodge"
            images={[
              { src: '/ds/lodge/rooms/double.jpg', alt: 'Double room at Soqtapata Lodge' },
              { src: '/ds/lodge/facilities/library.jpg', alt: 'Lodge library' },
              { src: '/ds/lodge/arrival.jpg', alt: 'Arrival at Soqtapata Lodge' },
            ]}
            eyebrow="6 rooms · Up to 2 guests"
            title="Double Room"
            description="Private room · Shared bathroom · Hot shower"
          />
        </div>
        <p className="ds-lodge-accommodation__note">Cottage subject to availability; book early. Max 2 guests per room.</p>
      </div>
    </section>
  )
}
