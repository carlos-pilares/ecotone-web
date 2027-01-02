import { FeatureItem } from '@/components/ds/FeatureItem'
import { SectionOpening } from '@/components/ds/SectionOpening'

import './ds.css'

const ITEMS = [
  { title: 'Full board meals', body: 'Breakfast, lunch & dinner. Fresh local ingredients.', icon: '/ds/icons/dining.svg' },
  { title: 'Expert naturalist guide', body: 'Certified bilingual naturalist all day.', icon: '/ds/icons/binoculars.svg' },
  { title: 'Private 4x4 transport', body: 'Pickup & return from Cusco.', icon: '/ds/icons/4x4.svg' },
  { title: 'Rubber boots', body: 'Provided at the lodge.', icon: '/ds/icons/hiker.svg' },
  { title: 'CIDS station access', body: 'Visit active conservation research.', icon: '/ds/icons/science.svg' },
  { title: 'Satellite WiFi', body: 'Limited — common area only.', icon: '/ds/icons/information.svg' },
  { title: 'Hot showers', body: 'Hot water.', icon: '/ds/icons/information.svg' },
  { title: 'Nature library', body: 'Field guides, species books & maps.', icon: '/ds/icons/book.svg' },
  { title: 'Filtered drinking water', body: 'Available throughout the day.', icon: '/ds/icons/information.svg' },
]

export function LodgeInclusions({
  eyebrow = 'YOUR STAY',
  headline = 'What’s included',
  items = ITEMS,
}: {
  eyebrow?: string
  headline?: string
  items?: { title: string; body: string; icon: string }[]
}) {
  return (
    <section className="ds-section">
      <div className="ds-section__inner">
        <SectionOpening eyebrow={eyebrow} headline={headline} />
        <div className="ds-lodge-inclusions">
          {items.map((item) => (
            <FeatureItem
              key={item.title}
              layout="list"
              title={item.title}
              body={item.body}
              icon={
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.icon} alt="" width={32} height={32} />
              }
            />
          ))}
        </div>
      </div>
    </section>
  )
}
