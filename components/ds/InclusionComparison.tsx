'use client'

import { useState } from 'react'

import { DsDialog } from '@/components/ds/DsDialog'
import { IconPlus } from '@/components/ds/icons'
import { OverlayNav } from '@/components/ds/OverlayNav'
import { EcotoneIconButton } from '@/components/ui/EcotoneIconButton'

import './ds.css'

export type InclusionItem = {
  title: string
  body?: string
}

const DEFAULT_INCLUDED: InclusionItem[] = [
  { title: 'Airport transfers', body: 'Cusco collection and departure drop-off on request.' },
  { title: 'Accommodation', body: '32 nights, including Cusco, cloud forest and 28 nights at MLC.' },
  { title: 'Meals', body: 'From Day 2 to the final day; dietary requirements on application.' },
  { title: 'Transport', body: 'Cusco to the station and back, including river navigation and safety equipment.' },
  { title: 'Emergency First Response', body: 'Field first aid training with qualified staff.' },
  { title: 'Safety training' },
  { title: 'Research training', body: 'Tropical ecology, trail system and research protocols.' },
  { title: 'Supervised projects', body: 'Allocation with a supervisor and rotations through live projects.' },
  { title: 'Weekly learning', body: 'Talks, debates and workshops.' },
  { title: 'Rubber boots', body: 'Provided at the station.' },
  { title: 'Drinking water, tea and coffee', body: 'Available at the station.' },
  { title: 'Machuwasi wetland', body: 'At least one visit.' },
  { title: 'Shintuya', body: 'Hot springs and waterfall day trip; included in four- and six-week programmes.' },
]

const DEFAULT_EXCLUDED: InclusionItem[] = [
  { title: 'Flights' },
  { title: 'Travel insurance' },
  { title: 'Vaccinations and medication' },
  { title: 'Personal equipment' },
  { title: 'Internet' },
  { title: 'Extra nights' },
  { title: 'Refugio Romero extension' },
  { title: 'Alcohol and personal expenses' },
  { title: 'Gratuities' },
  { title: 'Delays beyond our control' },
]

type InclusionList = 'included' | 'excluded'

export function InclusionComparison({
  included = DEFAULT_INCLUDED,
  excluded = DEFAULT_EXCLUDED,
  compact = false,
  compactCount = 5,
  containedModal = false,
}: {
  included?: InclusionItem[]
  excluded?: InclusionItem[]
  compact?: boolean
  compactCount?: number
  containedModal?: boolean
}) {
  const [openList, setOpenList] = useState<InclusionList | null>(null)
  const includedVisible = compact ? included.slice(0, compactCount) : included
  const excludedVisible = compact ? excluded.slice(0, compactCount) : excluded
  const showingIncluded = openList !== 'excluded'
  const modalItems = showingIncluded ? included : excluded

  return (
    <div className={['ds-inclusions-host', containedModal ? 'ds-inclusions-host--contained' : ''].filter(Boolean).join(' ')}>
      <div className="ds-inclusions">
        <section className="ds-inclusions__panel ds-inclusions__panel--included">
          <h2>Included</h2>
          <ul>
            {includedVisible.map((item) => (
              <li key={item.title}>
                <span aria-hidden="true">•</span>
                <div>
                  <p className="ds-inclusions__title">{item.title}</p>
                  {item.body ? <p className="ds-inclusions__body">{item.body}</p> : null}
                </div>
              </li>
            ))}
          </ul>
          {compact && included.length > compactCount ? (
            <div className="ds-inclusions__more">
              <p>{included.length - compactCount} more included items</p>
              <EcotoneIconButton
                surface="on-cream"
                aria-label="See full inclusions"
                aria-haspopup="dialog"
                aria-expanded={openList === 'included'}
                onClick={() => setOpenList('included')}
                icon={<IconPlus tone="dark" size={24} />}
              />
            </div>
          ) : null}
        </section>
        <section className="ds-inclusions__panel ds-inclusions__panel--excluded">
          <h2>Not included</h2>
          <ul>
            {excludedVisible.map((item) => (
              <li key={item.title}>
                <span aria-hidden="true">–</span>
                <div>
                  <p className="ds-inclusions__excluded">{item.title}</p>
                </div>
              </li>
            ))}
          </ul>
          {compact && excluded.length > compactCount ? (
            <div className="ds-inclusions__more">
              <p>{excluded.length - compactCount} more exclusions</p>
              <EcotoneIconButton
                surface="on-cream"
                aria-label="See full exclusions"
                aria-haspopup="dialog"
                aria-expanded={openList === 'excluded'}
                onClick={() => setOpenList('excluded')}
                icon={<IconPlus tone="dark" size={24} />}
              />
            </div>
          ) : null}
        </section>
      </div>
      <DsDialog
        open={openList !== null}
        onClose={() => setOpenList(null)}
        eyebrow="YOUR PROGRAMME"
        title={showingIncluded ? 'What’s included' : 'Not included'}
        contained={containedModal}
        wide
        footer={
          <OverlayNav
            label={showingIncluded ? '1 of 2 · Next: Not included' : '2 of 2 · Previous: What’s included'}
            canPrev={!showingIncluded}
            canNext={showingIncluded}
            onPrev={() => setOpenList('included')}
            onNext={() => setOpenList('excluded')}
          />
        }
      >
        <ul className="ds-inclusions-modal">
          {modalItems.map((item) => (
            <li key={item.title}>
              <p>
                {showingIncluded ? '•' : '–'} {item.title}
              </p>
              {item.body ? <p>{item.body}</p> : null}
            </li>
          ))}
        </ul>
      </DsDialog>
    </div>
  )
}
