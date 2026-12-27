import { FeatureItem } from '@/components/ds/FeatureItem'
import { InteractiveCard } from '@/components/ds/InteractiveCard'
import { ResearchEvidenceCard } from '@/components/ds/ResearchEvidenceCard'
import { SectionOpening } from '@/components/ds/SectionOpening'
import { EcotoneStat } from '@/components/ds/EcotoneStat'
import { DS_ROUTES } from '@/lib/ds/routes'

import './ds.css'

export function LodgeScience() {
  return (
    <section className="ds-section ds-lodge-science">
      <div className="ds-section__inner">
        <SectionOpening
          surface="dark"
          eyebrow="CIDS RESEARCH CENTRE"
          headline="Science is part of the stay"
          lede="CIDS — the Conservation, Investigation & Development Station — operates adjacent to the lodge. Guests can visit active research projects, meet resident biologists, and understand the conservation work that their booking funds."
        />
        <div className="ds-lodge-science__desktop">
          <div className="ds-lodge-science__metrics">
            <ResearchEvidenceCard value="9,618 ha" title="Hectares protected" body="" />
            <ResearchEvidenceCard value="10+" title="Active research projects" body="" />
            <ResearchEvidenceCard value="300+" title="Bird species recorded" body="" />
          </div>
          <div className="ds-lodge-science__methods">
            <ResearchEvidenceCard
              kind="research"
              size="wide"
              title="Wildlife monitoring & tracking"
              body="Camera traps and bioacoustic monitoring of spectacled bear, puma and woolly monkey."
            />
            <ResearchEvidenceCard
              kind="research"
              size="wide"
              title="Herpetology studies"
              body="Reptile and amphibian surveys — HERPIRO’s founding research focus. Night walks include active species ID."
            />
          </div>
        </div>
        <div className="ds-lodge-science__mobile">
          <div className="ds-lodge-science__stats">
            <EcotoneStat value="9,618 ha" label="Hectares protected" />
            <EcotoneStat value="10+" label="Active research projects" />
            <EcotoneStat value="300+" label="Bird species recorded" />
          </div>
          <FeatureItem
            layout="list"
            surface="dark"
            title="Wildlife monitoring & tracking"
            body="Camera traps and bioacoustic monitoring of spectacled bear, puma and woolly monkey."
          />
          <FeatureItem
            layout="list"
            surface="dark"
            title="Herpetology studies"
            body="Reptile and amphibian surveys — HERPIRO’s founding research focus. Night walks include active species ID."
          />
        </div>
        <p className="ds-lodge-science__note">Every booking directly funds ongoing conservation operations at CIDS.</p>
        <InteractiveCard
          layout="editorial"
          action="reveal"
          surface="dark"
          eyebrow="SOQTAPATA · SCIENCE & DATA"
          title="Discover the research behind your stay."
          description="Explore Soqtapata’s research projects, biodiversity monitoring and conservation work."
          modalActionHref={DS_ROUTES.lodges.soqtapata}
        />
      </div>
    </section>
  )
}
