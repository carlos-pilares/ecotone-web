import './ds.css'

export function HighlightGroup({
  items,
  tone = 'light',
}: {
  items: string[]
  tone?: 'light' | 'dark'
}) {
  return (
    <ul className={tone === 'dark' ? 'ds-highlights ds-highlights--dark' : 'ds-highlights'}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}
