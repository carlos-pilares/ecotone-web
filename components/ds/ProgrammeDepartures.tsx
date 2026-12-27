'use client'

import { useState } from 'react'

import { FeatureItem } from '@/components/ds/FeatureItem'
import { EcotoneTextLinkButton } from '@/components/ds/EcotoneTextLink'

import './ds.css'

const DATES = [
  '25 Jan – 26 Feb',
  '22 Feb – 26 Mar',
  '22 Mar – 23 Apr',
  '19 Apr – 21 May',
  '17 May – 18 Jun',
  '14 Jun – 16 Jul',
  '12 Jul – 13 Aug',
  '9 Aug – 10 Sep',
  '6 Sep – 8 Oct',
  '4 Oct – 5 Nov',
  '1 Nov – 3 Dec',
  '29 Nov – 31 Dec',
  '27 Dec – 28 Jan 2028',
]

export function ProgrammeDepartures({ defaultExpanded = false }: { defaultExpanded?: boolean }) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const visible = expanded ? DATES : DATES.slice(0, 4)

  return (
    <section className="ds-section ds-programme-departures">
      <div className="ds-section__inner">
        <div className="ds-programme-departures__grid">
          {visible.map((date) => (
            <article key={date} className="ds-departure-card">
              <FeatureItem layout="list" leading="none" title={date} body="4-week programme" />
            </article>
          ))}
        </div>
        <EcotoneTextLinkButton
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'Show fewer departures' : 'View all 13 departures'}
        </EcotoneTextLinkButton>
      </div>
    </section>
  )
}
