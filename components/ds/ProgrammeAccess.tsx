'use client'

import { useState } from 'react'

import { LeadCapture } from '@/components/ds/LeadCapture'
import { SectionOpening } from '@/components/ds/SectionOpening'
import { IconPlus } from '@/components/ds/icons'
import { EcotoneButton } from '@/components/ui/EcotoneButton'
import { EcotoneIconButton } from '@/components/ui/EcotoneIconButton'

import './ds.css'

const DURATIONS = [
  { duration: '2 weeks', price: 'Price pending', note: 'Awaiting confirmation' },
  { duration: '4 weeks', price: 'USD 2,600', note: 'per person' },
  { duration: '6 weeks', price: 'Price pending', note: 'Awaiting confirmation' },
]

export function ProgrammeAccess({
  duration = 'fixed',
  contained = false,
}: {
  duration?: 'fixed' | 'multiple'
  contained?: boolean
}) {
  const [open, setOpen] = useState(false)

  if (duration === 'fixed') {
    return (
      <section className="ds-section ds-programme-access">
        <div className="ds-section__inner">
          <div className="ds-programme-access__panel">
            <div>
              <h2>Explore the complete journey</h2>
              <p>Discover the full itinerary, detailed activities, accommodation and everything you need to plan your experience.</p>
            </div>
            <EcotoneButton onClick={() => setOpen(true)}>Get the full itinerary</EcotoneButton>
          </div>
        </div>
        <LeadCapture context="experience" open={open} contained={contained} onClose={() => setOpen(false)} />
      </section>
    )
  }

  return (
    <section className="ds-section ds-programme-access ds-programme-access--multiple">
      <div className="ds-section__inner">
        <SectionOpening
          eyebrow="YOUR CONSERVATION SEASON"
          headline="Choose how long you stay"
          lede="Become part of ongoing conservation research at the Manu Learning Centre."
        />
        <div className="ds-programme-access__durations">
          {DURATIONS.map((item) => (
            <article key={item.duration} className="ds-duration-card">
              <p className="ds-duration-card__duration">{item.duration}</p>
              <p className="ds-duration-card__price">{item.price}</p>
              <p className="ds-duration-card__note">{item.note}</p>
              <div className="ds-duration-card__action">
                <p>Explore programme</p>
                <EcotoneIconButton
                  surface="light"
                  aria-label={`Explore ${item.duration} programme`}
                  onClick={() => setOpen(true)}
                  icon={<IconPlus tone="light" size={24} />}
                />
              </div>
            </article>
          ))}
        </div>
      </div>
      <LeadCapture context="conservation" open={open} contained={contained} onClose={() => setOpen(false)} />
    </section>
  )
}
