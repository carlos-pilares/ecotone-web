import { FeatureItem } from '@/components/ds/FeatureItem'
import { InteractiveCard } from '@/components/ds/InteractiveCard'
import { ResearchEvidenceCard } from '@/components/ds/ResearchEvidenceCard'
import { SectionOpening } from '@/components/ds/SectionOpening'
import { EcotoneStat } from '@/components/ds/EcotoneStat'

import './ds.css'

export function LodgeScience({
  eyebrow = 'CIDS RESEARCH CENTRE',
  headline = 'Science is part of the stay',
  lede = 'CIDS — the Conservation, Investigation & Development Station — operates adjacent to the lodge. Guests can visit active research projects, meet resident biologists, and understand the conservation work that their booking funds.',
  metrics = [
    { value: '9,618 ha', title: 'Hectares protected' },
    { value: '10+', title: 'Active research projects' },
    { value: '300+', title: 'Bird species recorded' },
  ],
  methods = [
    {
      title: 'Wildlife monitoring & tracking',
      body: 'Camera traps and bioacoustic monitoring of spectacled bear, puma and woolly monkey.',
      iconSrc: '/ds/icons/camera.svg',
    },
    {
      title: 'Herpetology studies',
      body: 'Reptile and amphibian surveys — HERPIRO’s founding research focus. Night walks include active species ID.',
      iconSrc: '/ds/icons/science.svg',
    },
  ],
  note = 'Every booking directly funds ongoing conservation operations at CIDS.',
  cardEyebrow = 'SOQTAPATA · SCIENCE & DATA',
  cardTitle = 'Discover the research behind your stay.',
  cardDescription = 'Explore Soqtapata’s research projects, biodiversity monitoring and conservation work.',
  cardHref = 'https://www.soqtapata.com/cids',
  showCard = true,
}: {
  eyebrow?: string
  headline?: string
  lede?: string
  metrics?: { value: string; title: string }[]
  methods?: { title: string; body: string; iconSrc?: string }[]
  note?: string
  cardEyebrow?: string
  cardTitle?: string
  cardDescription?: string
  cardHref?: string
  showCard?: boolean
}) {
  return (
    <section className="ds-section ds-lodge-science">
      <div className="ds-section__inner">
        <SectionOpening surface="dark" eyebrow={eyebrow} headline={headline} lede={lede} />
        <div className="ds-lodge-science__desktop">
          <div className="ds-lodge-science__metrics">
            {metrics.map((metric) => (
              <ResearchEvidenceCard key={metric.title} size="standard" value={metric.value} title={metric.title} body="" />
            ))}
          </div>
          <div className="ds-lodge-science__methods">
            {methods.map((method) => (
              <ResearchEvidenceCard
                key={method.title}
                kind="research"
                size="wide"
                title={method.title}
                body={method.body}
                iconSrc={method.iconSrc}
              />
            ))}
          </div>
        </div>
        <div className="ds-lodge-science__mobile">
          <div className="ds-lodge-science__stats">
            {metrics[0] ? (
              <EcotoneStat value={metrics[0].value} label={metrics[0].title} surface="dark" />
            ) : null}
            <div className="ds-lodge-science__stats-secondary">
              {metrics.slice(1).map((metric) => (
                <EcotoneStat key={metric.title} value={metric.value} label={metric.title} surface="dark" />
              ))}
            </div>
          </div>
          {methods.map((method) => (
            <FeatureItem
              key={method.title}
              layout="list"
              surface="dark"
              title={method.title}
              body={method.body}
              icon={
                method.iconSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={method.iconSrc} alt="" width={32} height={32} />
                ) : undefined
              }
            />
          ))}
        </div>
        <p className="ds-lodge-science__note">{note}</p>
        {showCard ? (
          <InteractiveCard
            layout="editorial"
            action={cardHref ? 'external' : 'none'}
            surface="dark"
            eyebrow={cardEyebrow}
            title={cardTitle}
            description={cardDescription}
            href={cardHref}
          />
        ) : null}
      </div>
    </section>
  )
}
