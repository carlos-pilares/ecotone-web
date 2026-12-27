import { IconExternal } from '@/components/ds/icons'
import { EcotoneIconButtonLink } from '@/components/ui/EcotoneIconButton'

import './ds.css'

const PEOPLE = [
  {
    name: 'José Pilares',
    role: 'Founder & CEO',
    biography: 'Leads Ecotone with a conservation-led vision for travel in Cusco.',
    linkedinUrl: 'https://www.linkedin.com/in/josepilares/',
  },
  {
    name: 'Carlos Pilares',
    role: 'Co-Founder, Product & Experience',
    biography: 'Shapes journeys connecting nature, science, local knowledge and travel.',
    linkedinUrl: 'https://www.linkedin.com/in/carlospilares',
  },
  {
    name: 'Quinn Meyer',
    role: 'Crees Founder',
    biography: 'Anthropologist with long experience in Manu and sustainable forest management.',
    linkedinUrl: 'https://www.linkedin.com/in/quinnmeyer/',
  },
  {
    name: 'Igor Dueñas',
    role: 'Co-Founder, Business Development',
    biography: 'Builds sustainable enterprises and connects conservation with business growth.',
    linkedinUrl: 'https://www.linkedin.com/in/igorduenassolis/',
  },
]

export function AboutTeam() {
  return (
    <section className="ds-section ds-about-team">
      <div className="ds-section__inner">
        <p className="ds-eyebrow">THE PEOPLE BEHIND THE JOURNEY</p>
        <h2 className="ds-h2">Guided by people who live the landscape</h2>
        <p className="ds-body">
          Our journeys are shaped by local hosts, naturalist guides, researchers, conservation teams and communities who
          know these landscapes from the inside.
        </p>
        <div className="ds-about-team__grid">
          {PEOPLE.map((person) => (
            <article key={person.name} className="ds-profile-card">
              <div className="ds-profile-card__portrait" aria-hidden="true" />
              <div className="ds-profile-card__details">
                <h3>{person.name}</h3>
                <p className="ds-profile-card__role">{person.role}</p>
                <p className="ds-profile-card__bio">{person.biography}</p>
                <div className="ds-profile-card__action">
                  <p className="ds-profile-card__linkedin">LinkedIn</p>
                  <EcotoneIconButtonLink
                    href={person.linkedinUrl}
                    surface="light"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${person.name} on LinkedIn, opens in a new tab`}
                    icon={<IconExternal />}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
