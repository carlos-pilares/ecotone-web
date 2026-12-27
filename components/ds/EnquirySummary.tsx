import { Divider } from '@/components/ds/Divider'

import './ds.css'

export type EnquirySummaryRow = {
  label: string
  value: string
}

export function EnquirySummary({
  title = 'Soqtapata Pristine Immersion',
  rows = [
    { label: 'Duration', value: '3 days · 2 nights' },
    { label: 'Travel period', value: 'July 2027' },
    { label: 'Travellers', value: '2 travellers' },
  ],
}: {
  title?: string
  rows?: EnquirySummaryRow[]
}) {
  return (
    <section className="ds-enquiry-summary">
      <p className="ds-enquiry-summary__kicker">YOUR ENQUIRY</p>
      <h3 className="ds-enquiry-summary__title">{title}</h3>
      <Divider />
      {rows.map((row) => (
        <div key={row.label} className="ds-enquiry-summary__row">
          <p>{row.label}</p>
          <p>{row.value}</p>
        </div>
      ))}
    </section>
  )
}
