import { FeatureItem } from '@/components/ds/FeatureItem'
import { SectionOpening } from '@/components/ds/SectionOpening'

import './ds.css'

const OUTCOMES = [
  {
    title: 'Field research confidence',
    body: 'Comfort running surveys, handling equipment and working safely in remote tropical forest.',
  },
  {
    title: 'Conservation thinking',
    body: 'Understand how monitoring, community action and policy connect in real landscapes.',
  },
  {
    title: 'Data-to-impact mindset',
    body: 'See how field observations become datasets, reports and decisions that protect habitat.',
  },
]

export function LearningOutcomes() {
  return (
    <section className="ds-section">
      <div className="ds-section__inner">
        <SectionOpening
          eyebrow="LEARNING OUTCOMES"
          headline="What you take away"
          lede="Practical skills and conservation literacy — grounded in real fieldwork, not classroom theory."
        />
        <div className="ds-learning-outcomes">
          {OUTCOMES.map((item) => (
            <FeatureItem key={item.title} title={item.title} body={item.body} showDivider={false} />
          ))}
        </div>
      </div>
    </section>
  )
}
