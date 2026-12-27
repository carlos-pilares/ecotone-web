import { EcotoneStat } from '@/components/ds/EcotoneStat'

import './ds.css'

export function MetricStrip({ metrics }: { metrics: { value: string; label: string }[] }) {
  return (
    <section className="ds-metric-strip" aria-label="Key figures">
      <ul className="ds-metric-strip__list">
        {metrics.map((metric) => (
          <li key={metric.label}>
            <EcotoneStat value={metric.value} label={metric.label} />
          </li>
        ))}
      </ul>
    </section>
  )
}
