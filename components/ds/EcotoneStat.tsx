import './ds.css'

export function EcotoneStat({
  value,
  label,
  surface = 'light',
}: {
  value: string
  label: string
  surface?: 'light' | 'dark'
}) {
  return (
    <div className={surface === 'dark' ? 'ds-stat ds-stat--dark' : 'ds-stat'}>
      <p className="ds-stat__value">{value}</p>
      <p className="ds-stat__label">{label}</p>
    </div>
  )
}
