'use client'

import { Fragment, useState } from 'react'

import { Divider } from '@/components/ds/Divider'
import { DsDialog } from '@/components/ds/DsDialog'
import { OverlayNav } from '@/components/ds/OverlayNav'

import './ds.css'

export type ProgrammeDetailTopic = 'how-it-works' | 'typical-day'

const HOW_IT_WORKS = [
  { title: 'Arrival', body: 'Arrival to Cusco. When you arrive you will have a tour of the city and introduction to your journey to the Amazon.' },
  { title: 'The trip', body: 'Start of the journey. We will start the journey doing various important stops along the Andes before spending the night at the cloud forest to spot the cock-of-the-rock bird.' },
  { title: 'The station', body: 'Manu Learning Centre. You will get field protocols, equipment orientation, and the scientific methods you will use throughout your stay.' },
  { title: 'Projects', body: 'Participation in projects. You will support and learn from different surveys and biodiversity projects while also learning Spanish.' },
  { title: 'Explore', body: '' },
]

const TYPICAL_DAY = [
  { time: 'Pre-dawn', title: 'Dawn transect & monitoring', body: 'Macaws, parrots and parakeets monitoring at our claylick' },
  { time: 'Morning', title: 'Breakfast', body: 'Enjoy our lovely food' },
  { time: 'Midday', title: 'Field support', body: 'Participate in butterfly surveys or biogarden' },
  { time: 'Early afternoon', title: 'Lunch & rest', body: 'Nice time to regain strength' },
  { time: 'Afternoon', title: 'Let’s back to it', body: 'Workshops on different species and Spanish lessons' },
  { time: 'Night', title: 'Dinner', body: 'Enjoy our food' },
  { time: 'Night', title: 'Night walks', body: 'Amphibians and reptiles surveys' },
]

export function ProgrammeDetail({
  topic = 'how-it-works',
  open = true,
  contained = false,
  onClose,
}: {
  topic?: ProgrammeDetailTopic
  open?: boolean
  contained?: boolean
  onClose?: () => void
}) {
  const [current, setCurrent] = useState<ProgrammeDetailTopic>(topic)
  const isHow = current === 'how-it-works'

  return (
    <DsDialog
      open={open}
      onClose={onClose ?? (() => undefined)}
      eyebrow="THE PROGRAMME"
      title={isHow ? 'How it works' : 'A typical day'}
      contained={contained}
      wide
      footer={
        <OverlayNav
          label={isHow ? '1 of 2 · Next: A typical day' : '2 of 2 · Previous: How it works'}
          canPrev={!isHow}
          canNext={isHow}
          onPrev={() => setCurrent('how-it-works')}
          onNext={() => setCurrent('typical-day')}
        />
      }
    >
      <p className="ds-programme-detail__lede">
        {isHow
          ? 'One programme, a clear progression from arrival to contribution. Duration deepens each stage; the pathway stays the same. All volunteers experience the same core activities, what changes with 2, 4, 6 or 8 weeks is simply how many rotations of each project you complete.'
          : 'Rhythms shift with season and project rotation, this is the shape of a standard field day, not a fixed itinerary.'}
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="ds-programme-detail__photo"
        src={isHow ? '/ds/programme/how-it-works.jpg' : '/ds/programme/typical-day.jpg'}
        alt=""
      />
      {isHow ? (
        <ol className="ds-programme-detail__stages">
          {HOW_IT_WORKS.map((stage, index) => (
            <li key={stage.title}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <div>
                <p className="ds-programme-detail__stage-title">{stage.title}</p>
                {stage.body ? <p>{stage.body}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <>
          <div className="ds-programme-detail__day">
            {TYPICAL_DAY.map((row, index) => (
              <Fragment key={`${row.time}-${row.title}`}>
                <div className="ds-programme-detail__day-row">
                  <p className="ds-programme-detail__time">{row.time}</p>
                  <div>
                    <p className="ds-programme-detail__stage-title">{row.title}</p>
                    <p>{row.body}</p>
                  </div>
                </div>
                {index < TYPICAL_DAY.length - 1 ? <Divider /> : null}
              </Fragment>
            ))}
          </div>
          <p className="ds-programme-detail__note">
            Sundays are free days, time to rest, explore, read, swim, or connect with the field community.
          </p>
        </>
      )}
    </DsDialog>
  )
}
