import './ds.css'

const METRICS = [
  {
    value: '9,618 ha',
    label: 'SOQTAPATA RESERVE',
    body: 'Wake to the sounds of the cloud forest, share meals at the lodge and explore the trails with people who know this landscape intimately. Soqtapata is the only accommodation within the 9,618-hectare reserve, beside the CIDS research station.',
  },
  {
    value: '3,065 ha',
    label: 'MANU BIO-LODGE',
    body: 'Manu Bio-Lodge lies within 3,065 hectares of protected tropical forest in the Kosñipata Valley. Managed by Conservación Amazónica (ACCA), the lodge brings together nature travel, biodiversity research and sustainable agriculture. Every stay supports the conservation of forests at the foothills of the Eastern Andes.',
  },
  {
    value: '643 ha',
    label: 'MANU LEARNING CENTRE',
    body: 'The Manu Learning Centre is a biological research station and eco-lodge nestled within the Mascoitania Reserve, a 643-hectare private conservation area. As a hub for forest regeneration and biodiversity monitoring, the lodge offers a rare opportunity to live alongside researchers and conservationists. Your stay directly supports the long-term scientific and conservation projects of the Crees Foundation.',
  },
  {
    value: '580 ha',
    label: 'WAYQECHA RESERVE',
    body: 'Wayqecha is a cloud forest research hub protecting 580 hectares of montane forest where the Andes descend towards the Amazon basin. Managed by Conservación Amazónica (ACCA), the lodge serves as a vital buffer for Manu National Park. Every stay supports scientific research and the protection of endemic species within this remarkable biodiversity corridor.',
  },
]

export function AboutImpact() {
  return (
    <section className="ds-section ds-about-impact">
      <div className="ds-section__inner">
        <p className="ds-eyebrow">A GROWING PLATFORM FOR REGENERATIVE TRAVEL</p>
        <h2 className="ds-h2">The impact behind every journey</h2>
        <p className="ds-body">
          These numbers reflect years of conservation work, long-term partnerships, and a commitment to building tourism
          that creates value for the places it depends on.
        </p>
        <div className="ds-about-impact__metrics">
          {METRICS.map((metric) => (
            <article key={metric.label}>
              <p className="ds-about-impact__value">{metric.value}</p>
              <p className="ds-about-impact__label">{metric.label}</p>
              <p>{metric.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
