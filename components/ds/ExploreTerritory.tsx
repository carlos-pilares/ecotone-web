import { EditorialSplit } from '@/components/ds/EditorialSplit'
import { EcotoneTextLink } from '@/components/ds/EcotoneTextLink'
import { SectionOpening } from '@/components/ds/SectionOpening'
import { DS_ROUTES } from '@/lib/ds/routes'

import './ds.css'

export type ExploreTerritorySection = 'territory' | 'corridors' | 'gradient' | 'biodiversity'

const COPY = {
  territory: {
    eyebrow: 'THE TERRITORY',
    headline: 'An extraordinary transition.',
    lede: 'From the high Andes to the lowland Amazon, two conservation corridors connect landscapes, communities and living research stations.',
  },
  corridors: {
    eyebrow: 'CHOOSE YOUR OWN PATH',
    headline: 'Three routes. Three different worlds.',
    lede: 'Each route reveals a different side of the Andes and Amazon. Discover the one that speaks to your curiosity.',
  },
  gradient: {
    eyebrow: 'THE ALTITUDINAL GRADIENT',
    headline: 'Nature changes with every step.',
    lede: 'Follow the transition from high mountain landscapes through cloud forest to the Amazon lowlands.',
  },
  biodiversity: {
    eyebrow: 'A LIVING WORLD',
    headline: 'Discover biodiversity through science.',
    lede: 'Every ecosystem holds a different community of species. Our field teams use observation and monitoring to understand the forests we visit.',
  },
} as const

export function ExploreTerritory({ section = 'territory' }: { section?: ExploreTerritorySection }) {
  const copy = COPY[section]

  return (
    <section className={`ds-section ds-territory ds-territory--${section}`}>
      <div className="ds-section__inner">
        {section === 'corridors' ? (
          <SectionOpening eyebrow={copy.eyebrow} headline={copy.headline} lede={copy.lede} />
        ) : (
          <>
            <p className="ds-territory__eyebrow">{copy.eyebrow}</p>
            <h2 className="ds-h2">{copy.headline}</h2>
            <p className="ds-body">{copy.lede}</p>
          </>
        )}
        {section === 'territory' ? (
          <div className="ds-territory__schematic">
            <h3>Two corridors, three routes</h3>
            <p className="ds-territory__departure">CUSCO · common departure region</p>
            <div className="ds-territory__corridors">
              <article>
                <h4>Camanti–Soqtapata</h4>
                <p>Camanti Route</p>
                <p>Andean foothills · pristine forest · Soqtapata</p>
              </article>
              <article>
                <h4>Manu Biosphere</h4>
                <p>Manu Road → Manu Core</p>
                <p>Cloud forest · Kosñipata · lowland rainforest</p>
              </article>
            </div>
            <p className="ds-territory__note">Conceptual route diagram · not a geographic map</p>
          </div>
        ) : null}
        {section === 'gradient' ? (
          <div className="ds-territory__gradient">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="ds-territory__profile"
              src="/ds/territory/elevation-profile.svg"
              alt=""
              width={1200}
              height={300}
            />
            <div className="ds-territory__zones">
              <article>
                <h3>High Andes</h3>
                <p>Open high-elevation grasslands.</p>
              </article>
              <article>
                <h3>Cloud forest</h3>
                <p>Mist, epiphytes and forested slopes.</p>
              </article>
              <article>
                <h3>Lowland rainforest</h3>
                <p>Dense tropical forest and rivers.</p>
              </article>
            </div>
          </div>
        ) : null}
        {section === 'biodiversity' ? (
          <>
            <div className="ds-territory__species">
              <article>
                <h3>Birds</h3>
                <p>From cloud forest specialists to Amazonian birds.</p>
              </article>
              <article>
                <h3>Mammals</h3>
                <p>Discover signs of wildlife and the habitats they depend on.</p>
              </article>
              <article>
                <h3>Flora</h3>
                <p>Orchids, trees and the plants that shape these ecosystems.</p>
              </article>
            </div>
            <EcotoneTextLink href={DS_ROUTES.about} intent="contextual">
              Discover EcoSpeciesExplorer
            </EcotoneTextLink>
          </>
        ) : null}
      </div>
      {section === 'corridors' ? (
        <div className="ds-territory__routes">
          <EditorialSplit
            eyebrow="CAMANTI ROUTE"
            headline="A forest worth protecting."
            body="Discover pristine forests, mountain rivers and hidden waterfalls in Camanti. At Soqtapata, immerse yourself in a protected landscape where conservation is part of everyday life."
            imageUrl="/ds/experience/forest.jpg"
            imageAlt="Camanti cloud forest"
            linkLabel="Explore Camanti experiences"
            linkHref={DS_ROUTES.experiencesDetail.soqtapata}
          />
          <EditorialSplit
            media="start"
            eyebrow="MANU ROAD"
            headline="Nature in transition."
            body="Discover the extraordinary variety of the eastern Andes, where mountain landscapes, mist-covered cloud forests and Amazon foothills reveal different communities of life."
            imageUrl="/ds/experience/immersion.jpg"
            imageAlt="Manu Road landscape"
            linkLabel="Explore Manu Road experiences"
            linkHref={DS_ROUTES.experiencesDetail.manuGradient}
          />
          <EditorialSplit
            eyebrow="MANU CORE"
            headline="Life along the rivers."
            body="Explore the lowland Amazon through its rivers, forest trails and wildlife habitats. Discover the rhythms of a landscape shaped by water."
            imageUrl="/ds/article/river.jpg"
            imageAlt="Manu river"
            linkLabel="Explore Manu Core experiences"
            linkHref={DS_ROUTES.experiencesDetail.family}
          />
        </div>
      ) : null}
    </section>
  )
}
