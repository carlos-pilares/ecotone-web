import './ds.css'

export function HighlightGroup({ items }: { items: string[] }) {
  return (
    <ul className="ds-highlights">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}
