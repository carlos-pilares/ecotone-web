'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

import { FeatureItem } from '@/components/ds/FeatureItem'

import './ds.css'

export type FeatureStripItem = {
  title: string
  body: string
  icon?: ReactNode
}

function StripIcon({ src }: { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" width={40} height={40} />
  )
}

export function FeatureStrip({
  items,
  surface = 'cream',
}: {
  items: FeatureStripItem[]
  surface?: 'cream' | 'light' | 'muted'
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0.4)

  useEffect(() => {
    const node = scrollerRef.current
    if (!node) return
    const update = () => {
      const max = node.scrollWidth - node.clientWidth
      setProgress(max <= 0 ? 1 : Math.min(1, Math.max(0.2, node.scrollLeft / max || node.clientWidth / node.scrollWidth)))
    }
    update()
    node.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      node.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [items])

  return (
    <section className={`ds-feature-strip ds-feature-strip--${surface}`}>
      <div
        className="ds-feature-strip__grid"
        style={{ ['--ds-feature-strip-columns' as string]: items.length }}
      >
        {items.map((item) => (
          <FeatureItem
            key={item.title}
            title={item.title}
            body={item.body}
            icon={item.icon}
            showDivider={false}
          />
        ))}
      </div>
      <div className="ds-feature-strip__rail" ref={scrollerRef}>
        {items.map((item) => (
          <FeatureItem
            key={`${item.title}-rail`}
            title={item.title}
            body={item.body}
            icon={item.icon}
            showDivider={false}
          />
        ))}
      </div>
      <div className="ds-feature-strip__progress" aria-hidden="true">
        <span style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
    </section>
  )
}

export const EXPERIENCE_FEATURE_STRIP: FeatureStripItem[] = [
  { title: 'Max 8', body: 'Small groups', icon: <StripIcon src="/ds/icons/people.svg" /> },
  { title: 'Naturalist-led', body: 'Expert guide', icon: <StripIcon src="/ds/icons/binoculars.svg" /> },
  { title: 'Private transport', body: '4×4 road journey', icon: <StripIcon src="/ds/icons/4x4.svg" /> },
  { title: 'Full board', body: 'Meals included', icon: <StripIcon src="/ds/icons/dining.svg" /> },
  { title: 'Cloud forest', body: 'Ecosystem', icon: <StripIcon src="/ds/icons/ecosystem.svg" /> },
  { title: 'Forest trails', body: 'On foot', icon: <StripIcon src="/ds/icons/hiker.svg" /> },
]

export const LODGE_FEATURE_STRIP: FeatureStripItem[] = [
  { title: '7 rooms', body: '1 cottage · 6 double', icon: <StripIcon src="/ds/icons/bungalow.svg" /> },
  { title: 'Max 14', body: 'Guests total', icon: <StripIcon src="/ds/icons/people.svg" /> },
  { title: '~4.5h', body: 'From Cusco', icon: <StripIcon src="/ds/icons/4x4.svg" /> },
  { title: '900 m.a.s.l.', body: 'Altitude', icon: <StripIcon src="/ds/icons/location-feature.svg" /> },
  { title: 'Cloud forest', body: 'Ecosystem', icon: <StripIcon src="/ds/icons/ecosystem.svg" /> },
  {
    title: 'B Corp',
    body: 'HERPIRO certified',
    icon: (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/ds/icons/b-corp-dark.svg" alt="" width={27} height={40} />
    ),
  },
]
