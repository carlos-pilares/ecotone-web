import './ds.css'

export type EcotoneBadgeTone = 'cream' | 'neutral' | 'plain'

export function EcotoneBadge({
  label,
  tone = 'plain',
  className,
}: {
  label: string
  tone?: EcotoneBadgeTone
  className?: string
}) {
  return (
    <span className={['ds-badge', `ds-badge--${tone}`, className].filter(Boolean).join(' ')}>{label}</span>
  )
}
