import './ds.css'

const METRICS = [
  {
    value: '10,000+',
    label: 'PROTECTED HECTARES',
    body: 'We work only with partners that are protecting and researching nature and creating a positive impact in the communities.',
  },
  {
    value: '1,200+',
    label: 'SPECIES RECORDED',
    body: 'Birds, mammals, reptiles, amphibians, and insects documented through field research and monitoring.',
  },
  {
    value: '4.9',
    label: 'GUEST RATING',
    body: 'Consistently rated by travellers for meaningful, well-designed nature experiences.',
  },
  {
    value: '100%',
    label: 'CONSERVATION-LED',
    body: 'Every Ecotone journey is built around active conservation partners, local teams, and protected landscapes.',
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
        <p className="ds-about-impact__recognition">Recognised by · ATTA · PromPeru · ACCA · MINCETUR</p>
      </div>
    </section>
  )
}
