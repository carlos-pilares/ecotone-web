import './ds.css'

export function EcotoneStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="ds-stat">
      <p className="ds-stat__value">{value}</p>
      <p className="ds-stat__label">{label}</p>
    </div>
  )
}
