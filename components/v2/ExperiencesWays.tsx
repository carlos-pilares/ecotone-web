'use client'

import { EcotoneTextLinkButton } from '@/components/ds/EcotoneTextLink'
import { V2_EXPERIENCES_MEDIA, requestExperiencesCategory } from '@/lib/v2/experiences'
import { V2Picture } from '@/lib/v2/picture'

export function ExperiencesWays() {
  return (
    <section className="ds-experiences-ways" aria-labelledby="experiences-ways-heading">
      <h2 id="experiences-ways-heading" className="ds-experiences-ways__title">
        Two ways to go deeper.
      </h2>
      <div className="ds-experiences-ways__grid">
        <article className="ds-experiences-ways__item">
          <div className="ds-experiences-ways__media">
            <V2Picture base={V2_EXPERIENCES_MEDIA.journeys} alt="Guests exploring a forest stream and waterfall" width={1176} height={784} />
          </div>
          <h3>Journeys</h3>
          <p>Discover remarkable wildlife and landscapes with expert local guidance.</p>
          <EcotoneTextLinkButton intent="contextual" onClick={() => requestExperiencesCategory('journeys')}>
            Explore journeys
          </EcotoneTextLinkButton>
        </article>
        <article className="ds-experiences-ways__item">
          <div className="ds-experiences-ways__media">
            <V2Picture
              base={V2_EXPERIENCES_MEDIA.learning}
              alt="Field team learning outdoors"
              width={1176}
              height={784}
            />
          </div>
          <h3>Experiential Learning</h3>
          <p>Contribute to conservation projects and develop practical field skills.</p>
          <EcotoneTextLinkButton intent="contextual" onClick={() => requestExperiencesCategory('learning')}>
            Explore programmes
          </EcotoneTextLinkButton>
        </article>
      </div>
    </section>
  )
}
