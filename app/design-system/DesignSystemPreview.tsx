'use client'

import type { ReactNode } from 'react'

import { BookingSummaryCard } from '@/components/ds/BookingSummaryCard'
import { CardRail } from '@/components/ds/CardRail'
import { EcotoneBadge } from '@/components/ds/EcotoneBadge'
import { EcotoneRating } from '@/components/ds/EcotoneRating'
import { EcotoneStat } from '@/components/ds/EcotoneStat'
import { EcotoneTextLink } from '@/components/ds/EcotoneTextLink'
import { EditorialSplit } from '@/components/ds/EditorialSplit'
import { ExperienceCollection } from '@/components/ds/ExperienceCollection'
import { GlobalFooter } from '@/components/ds/GlobalFooter'
import { ImmersiveVideo } from '@/components/ds/ImmersiveVideo'
import { InteractiveCard } from '@/components/ds/InteractiveCard'
import { PartnersSection } from '@/components/ds/PartnersSection'
import { MetricStrip } from '@/components/ds/MetricStrip'
import { PublicationCard } from '@/components/ds/PublicationCard'
import { DESIGN_SYSTEM_REGISTRY } from '@/components/ds/registry'
import { ReviewCard } from '@/components/ds/ReviewCard'
import { SectionOpening } from '@/components/ds/SectionOpening'
import { SiteChrome } from '@/components/ds/SiteChrome'
import { TestimonialsSection } from '@/components/ds/TestimonialsSection'
import { ExperienceCard } from '@/components/experience/ExperienceCard'
import { EcotoneButton } from '@/components/ui/EcotoneButton'
import { IconPlus } from '@/components/ds/icons'
import { EcotoneIconButton } from '@/components/ui/EcotoneIconButton'
import {
  DS_ARTICLES,
  DS_EXPERIENCE_CARDS,
  DS_FEATURED_QUOTES,
  DS_MEDIA,
  DS_METRICS,
  DS_PARTNERS,
  DS_REVIEWS,
  DS_TECH,
} from '@/lib/ds/fixtures'
import { DS_ROUTES } from '@/lib/ds/routes'

const TOKENS = [
  ['surface/page', 'var(--surface-page)'],
  ['surface/cream', 'var(--surface-cream)'],
  ['surface/muted', 'var(--surface-muted)'],
  ['surface/inverse', 'var(--surface-inverse)'],
  ['surface/review-dark', 'var(--surface-review-dark)'],
  ['surface/accent', 'var(--surface-accent)'],
  ['text/primary', 'var(--text-primary)'],
  ['text/secondary', 'var(--text-secondary)'],
  ['action/primary', 'var(--action-primary)'],
  ['action/hover', 'var(--action-hover)'],
  ['editorial/accent', 'var(--editorial-accent)'],
  ['glass/dark', 'var(--glass-dark)'],
]

function Specimen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="ds-preview__specimen">
      <p className="ds-preview__label">{label}</p>
      {children}
    </div>
  )
}

export function DesignSystemPreview({ viewport }: { viewport: 'desktop' | 'mobile' }) {
  const isMobile = viewport === 'mobile'

  return (
    <div className="ds-preview-canvas">
      <section className="ds-preview__section" id="foundations">
        <h2>Foundations and tokens</h2>
        <p>Semantic tokens used by every Design System component.</p>
        <div className="ds-preview__row">
          {TOKENS.map(([name, value]) => (
            <div key={name} className="ds-preview__token">
              <div className="ds-preview__swatch" style={{ background: value }} />
              <span>{name}</span>
            </div>
          ))}
        </div>
        <div className="ds-preview__stack" style={{ marginTop: 24 }}>
          <p className="ds-eyebrow">Eyebrow 12 / 600 / 18%</p>
          <h2 className="ds-h2">Heading H2</h2>
          <p className="ds-body">Body Light 15 / 300 / 1.65. Lexend across Ecotone surfaces.</p>
        </div>
      </section>

      <section className="ds-preview__section" id="buttons">
        <h2>Button</h2>
        <p>Primary, Secondary and Ghost. Standard and Compact. Hover, focus, pressed and disabled are native states.</p>
        <div className="ds-preview__row">
          <Specimen label="Primary / Standard">
            <EcotoneButton>See availability</EcotoneButton>
          </Specimen>
          <Specimen label="Secondary / Standard">
            <EcotoneButton variant="secondary">See availability</EcotoneButton>
          </Specimen>
          <Specimen label="Ghost / Standard">
            <EcotoneButton variant="ghost">See availability</EcotoneButton>
          </Specimen>
          <Specimen label="Primary / Compact">
            <EcotoneButton size="compact">See availability</EcotoneButton>
          </Specimen>
          <Specimen label="Secondary / Compact">
            <EcotoneButton variant="secondary" size="compact">
              See availability
            </EcotoneButton>
          </Specimen>
          <Specimen label="Ghost / Compact">
            <EcotoneButton variant="ghost" size="compact">
              See availability
            </EcotoneButton>
          </Specimen>
          <Specimen label="Primary / Disabled">
            <EcotoneButton disabled>See availability</EcotoneButton>
          </Specimen>
          <Specimen label="Secondary / Disabled">
            <EcotoneButton variant="secondary" disabled>
              See availability
            </EcotoneButton>
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section" id="icon-buttons">
        <h2>IconButton</h2>
        <div className="ds-preview__row">
          <Specimen label="Light">
            <EcotoneIconButton surface="light" aria-label="Add light" icon={<IconPlus tone="light" size={24} />} />
          </Specimen>
          <Specimen label="Dark">
            <div style={{ background: 'var(--surface-inverse)', padding: 12 }}>
              <EcotoneIconButton surface="dark" aria-label="Add dark" icon={<IconPlus size={24} />} />
            </div>
          </Specimen>
          <Specimen label="Accent">
            <EcotoneIconButton surface="accent" aria-label="Add accent" icon={<IconPlus tone="light" size={24} />} />
          </Specimen>
          <Specimen label="Disabled">
            <EcotoneIconButton surface="light" aria-label="Disabled" icon={<IconPlus tone="light" size={24} />} disabled />
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section" id="text-links">
        <h2>TextLink</h2>
        <div className="ds-preview__stack">
          <Specimen label="Light / Commercial and contextual">
            <div className="ds-preview__row">
              <EcotoneTextLink href={DS_ROUTES.about}>Learn more</EcotoneTextLink>
              <EcotoneTextLink href={DS_ROUTES.about} intent="contextual">
                Learn more
              </EcotoneTextLink>
            </div>
          </Specimen>
          <Specimen label="Cream / Commercial and contextual">
            <div className="ds-preview__row" style={{ background: 'var(--surface-cream)', padding: 12 }}>
              <EcotoneTextLink href={DS_ROUTES.about} surface="cream">
                Learn more
              </EcotoneTextLink>
              <EcotoneTextLink href={DS_ROUTES.about} intent="contextual" surface="cream">
                Learn more
              </EcotoneTextLink>
            </div>
          </Specimen>
          <Specimen label="Dark / Commercial and contextual">
            <div className="ds-preview__row" style={{ background: 'var(--surface-inverse)', padding: 12 }}>
              <EcotoneTextLink href={DS_ROUTES.about} surface="dark">
                Learn more
              </EcotoneTextLink>
              <EcotoneTextLink href={DS_ROUTES.about} intent="contextual" surface="dark">
                Learn more
              </EcotoneTextLink>
            </div>
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section" id="badges">
        <h2>Badge, Rating, Stat</h2>
        <div className="ds-preview__row">
          <Specimen label="Badge / Cream">
            <EcotoneBadge label="Conservation" tone="cream" />
          </Specimen>
          <Specimen label="Badge / Neutral">
            <EcotoneBadge label="Conservation" tone="neutral" />
          </Specimen>
          <Specimen label="Badge / Plain">
            <EcotoneBadge label="Conservation" tone="plain" />
          </Specimen>
          <Specimen label="Rating">
            <EcotoneRating />
          </Specimen>
          <Specimen label="Stat">
            <EcotoneStat value="3" label="Routes" />
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section" id="experience-card">
        <h2>ExperienceCard</h2>
        <p>Listing remains the production default. Editorial and rail follow the Design System.</p>
        <div className="ds-preview__row">
          <Specimen label="Listing">
            <div style={{ width: 280 }}>
              <ExperienceCard card={DS_EXPERIENCE_CARDS[0]} />
            </div>
          </Specimen>
          <Specimen label="Editorial / Default">
            <ExperienceCard card={DS_EXPERIENCE_CARDS[1]} layout="editorial" />
          </Specimen>
          <Specimen label="Editorial / Cream">
            <ExperienceCard card={DS_EXPERIENCE_CARDS[1]} layout="editorial" surface="cream" />
          </Specimen>
          <Specimen label="Rail">
            <ExperienceCard card={DS_EXPERIENCE_CARDS[1]} layout="rail" />
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section" id="cards">
        <h2>ReviewCard, PublicationCard, InteractiveCard, BookingSummaryCard</h2>
        <div className="ds-preview__row">
          <Specimen label="Review / Default">
            <ReviewCard {...DS_REVIEWS[0]} />
          </Specimen>
          <Specimen label="Review / Cream">
            <ReviewCard {...DS_REVIEWS[1]} surface="cream" />
          </Specimen>
          <Specimen label="Review / Dark">
            <ReviewCard {...DS_REVIEWS[2]} surface="dark" />
          </Specimen>
          <Specimen label="Publication">
            <PublicationCard {...DS_ARTICLES[0]} />
          </Specimen>
          <Specimen label="Interactive / Photo / None">
            <InteractiveCard
              layout="photo"
              action="none"
              title={DS_TECH[0].title}
              description={DS_TECH[0].description}
              imageUrl={DS_TECH[0].imageUrl}
              imageAlt={DS_TECH[0].imageAlt}
            />
          </Specimen>
          <Specimen label="Interactive / Editorial / Reveal closed">
            <InteractiveCard
              layout="editorial"
              action="reveal"
              surface="cream"
              eyebrow="FIELD RESEARCH"
              title="Conservation in action"
              description="Discover the research behind our field programmes."
              modalDescription="Learn how field research contributes to protecting the forest and its biodiversity."
              modalImageUrl="/ds/modal/conservation-in-action.webp"
              modalImageAlt="Field team in the forest"
              modalActionHref={DS_ROUTES.experiencesDetail.conservationSeason}
            />
          </Specimen>
          <Specimen label="Interactive / Photo / Navigate">
            <InteractiveCard
              layout="photo"
              action="navigate"
              title="Conservation in action"
              description="Discover the research behind our field programmes."
              imageUrl={DS_MEDIA.conservation}
              imageAlt="Field team"
              href={DS_ROUTES.experiencesDetail.conservationSeason}
            />
          </Specimen>
          <Specimen label="Booking summary">
            <BookingSummaryCard />
          </Specimen>
        </div>
        <div className="ds-preview__modal-open">
          <Specimen label="Interactive / Editorial / Reveal open">
            <InteractiveCard
              layout="editorial"
              action="reveal"
              surface="cream"
              eyebrow="FIELD RESEARCH"
              title="Conservation in action"
              description="Open state for Design System review."
              modalDescription="Learn how field research contributes to protecting the forest and its biodiversity."
              modalImageUrl="/ds/modal/conservation-in-action.webp"
              modalImageAlt="Field team in the forest"
              modalActionHref={DS_ROUTES.experiencesDetail.conservationSeason}
              containedModal
              defaultOpen
            />
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section ds-preview__section--bleed" id="header">
        <h2>Header, GlobalMenu and Footer</h2>
        <p>Closed and open states stay visible. Legacy production chrome is unchanged.</p>
        <div className="ds-preview__stack">
          <Specimen label="Header / Solid / Closed">
            <SiteChrome tone="solid" breakpoint={viewport} contained />
          </Specimen>
          <Specimen label="Header / On media / Closed">
            <div style={{ background: '#1a1209' }}>
              <SiteChrome tone="on-media" breakpoint={viewport} contained />
            </div>
          </Specimen>
          <Specimen label={isMobile ? 'GlobalMenu / Mobile main / Open' : 'GlobalMenu / Experiences / Open'}>
            <SiteChrome
              tone="solid"
              breakpoint={viewport}
              contained
              initialView={isMobile ? 'mobile-main' : 'desktop'}
            />
          </Specimen>
          <Specimen label={isMobile ? 'GlobalMenu / Mobile experiences / Open' : 'GlobalMenu / Lodges / Open'}>
            <SiteChrome
              tone="solid"
              breakpoint={viewport}
              contained
              initialView={isMobile ? 'mobile-experiences' : 'desktop-lodges'}
            />
          </Specimen>
          {isMobile ? (
            <Specimen label="GlobalMenu / Mobile lodges / Open">
              <SiteChrome tone="solid" breakpoint={viewport} contained initialView="mobile-lodges" />
            </Specimen>
          ) : null}
          <Specimen label="Footer">
            <GlobalFooter />
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section" id="patterns">
        <h2>Section patterns</h2>
        <div className="ds-preview__stack">
          <Specimen label="SectionOpening / Default">
            <SectionOpening
              eyebrow="THE EXPERIENCE"
              headline="Explore with purpose."
              lede="Discover the forest through meaningful experiences, guided by the people who know it best."
            />
          </Specimen>
          <Specimen label="SectionOpening / Centred / Cream">
            <SectionOpening
              layout="centred"
              surface="cream"
              eyebrow="THE EXPERIENCE"
              headline="Explore with purpose."
              lede="Discover the forest through meaningful experiences, guided by the people who know it best."
            />
          </Specimen>
          <Specimen label="SectionOpening / Split / Dark">
            <SectionOpening
              layout="split"
              surface="dark"
              eyebrow="THE EXPERIENCE"
              headline="Explore with purpose."
              lede="Discover the forest through meaningful experiences, guided by the people who know it best."
            />
          </Specimen>
          <Specimen label="MetricStrip">
            <MetricStrip metrics={DS_METRICS} />
          </Specimen>
          <Specimen label="EditorialSplit / Media end">
            <EditorialSplit
              eyebrow="STAY, EXPLORE & LEARN"
              headline="A deeper connection with nature."
              body="Discover extraordinary landscapes, explore alongside local experts and experience conservation in a more meaningful way."
              imageUrl={DS_MEDIA.editorial}
              imageAlt="Lodge overlooking the forest"
              buttonLabel="Explore experiences"
              buttonHref={DS_ROUTES.experiences}
              linkLabel="Learn more"
              linkHref={DS_ROUTES.about}
            />
          </Specimen>
          <Specimen label="EditorialSplit / Media start / Cream">
            <EditorialSplit
              media="start"
              surface="cream"
              eyebrow="WHY ECOTONE"
              headline="Travel with a conservation purpose."
              body="Journeys are designed around the ecosystems, communities and research that make this landscape unique."
              imageUrl={DS_MEDIA.why}
              imageAlt="Forest canopy"
              buttonLabel="Explore experiences"
              buttonHref={DS_ROUTES.experiences}
            />
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section ds-preview__section--bleed" id="hero">
        <h2>ImmersiveVideo</h2>
        <ImmersiveVideo />
      </section>

      <section className="ds-preview__section ds-preview__section--bleed" id="collections">
        <h2>Experience Collection, Technology, Latest, Partners, Testimonials</h2>
        <ExperienceCollection
          groups={[
            {
              title: 'Nature journeys',
              href: DS_ROUTES.experiences,
              linkLabel: 'Explore nature journeys',
              cards: DS_EXPERIENCE_CARDS.slice(0, 4),
            },
            {
              title: 'Conservation & field learning',
              href: DS_ROUTES.experiencesDetail.conservationSeason,
              linkLabel: 'Explore conservation',
              cards: DS_EXPERIENCE_CARDS.slice(3),
            },
          ]}
        />
        <div className="ds-technology">
          <CardRail label="Technology" bleed gap="technology" tone="clear-dark">
            {DS_TECH.map((item) => (
              <InteractiveCard
                key={item.title}
                layout="photo"
                action="none"
                surface="dark"
                title={item.title}
                description={item.description}
                imageUrl={item.imageUrl}
                imageAlt={item.imageAlt}
              />
            ))}
          </CardRail>
        </div>
        <CardRail label="Latest from Ecotone" bleed gap="publication">
          {DS_ARTICLES.map((article) => (
            <PublicationCard key={article.title} {...article} />
          ))}
        </CardRail>
        <PartnersSection partners={DS_PARTNERS} />
        <TestimonialsSection reviews={DS_REVIEWS} quotes={DS_FEATURED_QUOTES} />
        <TestimonialsSection surface="dark" reviews={DS_REVIEWS} quotes={DS_FEATURED_QUOTES} />
      </section>

      <section className="ds-preview__section" id="registry">
        <h2>Component registry</h2>
        <div className="ds-preview__stack">
          {DESIGN_SYSTEM_REGISTRY.map((entry) => (
            <p key={entry.component} className="ds-body">
              <strong>{entry.component}</strong> · Figma {entry.figma} · {entry.code} · {entry.variants.join(', ')}
            </p>
          ))}
        </div>
      </section>
    </div>
  )
}
