'use client'

import { useEffect, useState, type ReactNode } from 'react'

import { AboutBCorp } from '@/components/ds/AboutBCorp'
import { AboutImpact } from '@/components/ds/AboutImpact'
import { AboutPrinciples } from '@/components/ds/AboutPrinciples'
import { AboutTeam } from '@/components/ds/AboutTeam'
import { AccordionGroup } from '@/components/ds/AccordionGroup'
import { ArtDirectedImage } from '@/components/ds/ArtDirectedImage'
import { ArticleCard } from '@/components/ds/ArticleCard'
import { ArticleHero } from '@/components/ds/ArticleHero'
import { ArticleModule, type ArticleModuleKind } from '@/components/ds/ArticleModule'
import { BeforeYouGo } from '@/components/ds/BeforeYouGo'
import { BookingConversion } from '@/components/ds/BookingConversion'
import { BookingSummaryCard } from '@/components/ds/BookingSummaryCard'
import { ConnectWithUs } from '@/components/ds/ConnectWithUs'
import { ConversionBanner } from '@/components/ds/ConversionBanner'
import { Divider } from '@/components/ds/Divider'
import { EnquirySummary } from '@/components/ds/EnquirySummary'
import { ExperienceAccommodation } from '@/components/ds/ExperienceAccommodation'
import { ExperienceCommercialHero } from '@/components/ds/ExperienceCommercialHero'
import { ExperienceFAQ } from '@/components/ds/ExperienceFAQ'
import { ExperienceInclusions } from '@/components/ds/ExperienceInclusions'
import { ExperienceNav } from '@/components/ds/ExperienceNav'
import { ExperienceTerms } from '@/components/ds/ExperienceTerms'
import { ExploreTerritory } from '@/components/ds/ExploreTerritory'
import { EXPERIENCE_FEATURE_STRIP, FeatureStrip, LODGE_FEATURE_STRIP } from '@/components/ds/FeatureStrip'
import { Glass } from '@/components/ds/Glass'
import { InclusionComparison } from '@/components/ds/InclusionComparison'
import { InternationalPhoneField } from '@/components/ds/InternationalPhoneField'
import { JourneyCard } from '@/components/ds/JourneyCard'
import { LeadCapture, type LeadCaptureContext } from '@/components/ds/LeadCapture'
import { LeadConfirmation, type LeadConfirmationContext } from '@/components/ds/LeadConfirmation'
import { LearningOutcomes } from '@/components/ds/LearningOutcomes'
import { LodgeAccommodation } from '@/components/ds/LodgeAccommodation'
import { LodgeFacilities } from '@/components/ds/LodgeFacilities'
import { LodgeFAQ } from '@/components/ds/LodgeFAQ'
import { LodgeInclusions } from '@/components/ds/LodgeInclusions'
import { LodgeJourneyCard } from '@/components/ds/LodgeJourneyCard'
import { LodgeLocation } from '@/components/ds/LodgeLocation'
import { LodgeScience } from '@/components/ds/LodgeScience'
import { MediaRail } from '@/components/ds/MediaRail'
import { OvernightStay } from '@/components/ds/OvernightStay'
import { PartnerLogo } from '@/components/ds/PartnerLogo'
import { ProgrammeAccess } from '@/components/ds/ProgrammeAccess'
import { ProgrammeDepartures } from '@/components/ds/ProgrammeDepartures'
import { ProgrammeDetail } from '@/components/ds/ProgrammeDetail'
import { ProgrammeOverview } from '@/components/ds/ProgrammeOverview'
import { ResearchEvidenceCard } from '@/components/ds/ResearchEvidenceCard'
import { ResearchProjects } from '@/components/ds/ResearchProjects'
import { SegmentedControl } from '@/components/ds/SegmentedControl'
import { SegmentOption } from '@/components/ds/SegmentOption'
import { SuccessIndicator } from '@/components/ds/SuccessIndicator'
import { TravellerGuide } from '@/components/ds/TravellerGuide'
import { DotPagination } from '@/components/ds/DotPagination'
import { EcotoneBadge } from '@/components/ds/EcotoneBadge'
import { EcotoneRating } from '@/components/ds/EcotoneRating'
import { EcotoneStat } from '@/components/ds/EcotoneStat'
import { EcotoneTextLink } from '@/components/ds/EcotoneTextLink'
import { EditorialSplit } from '@/components/ds/EditorialSplit'
import { ExperienceCollection } from '@/components/ds/ExperienceCollection'
import { FeatureItem } from '@/components/ds/FeatureItem'
import { GlobalFooter } from '@/components/ds/GlobalFooter'
import { HighlightGroup } from '@/components/ds/HighlightGroup'
import { ImmersiveVideo } from '@/components/ds/ImmersiveVideo'
import { InteractiveCard } from '@/components/ds/InteractiveCard'
import { LatestFromEcotone } from '@/components/ds/LatestFromEcotone'
import { PartnersSection } from '@/components/ds/PartnersSection'
import { PartnerLogoArtwork } from '@/components/ds/PartnerLogoArtwork'
import { MetricStrip } from '@/components/ds/MetricStrip'
import { PublicationCard } from '@/components/ds/PublicationCard'
import { DESIGN_SYSTEM_REGISTRY } from '@/components/ds/registry'
import { ReviewCard } from '@/components/ds/ReviewCard'
import { ScrollCue } from '@/components/ds/ScrollCue'
import { SectionOpening } from '@/components/ds/SectionOpening'
import { SiteChrome } from '@/components/ds/SiteChrome'
import { TechnologyCollection } from '@/components/ds/TechnologyCollection'
import { TestimonialsSection } from '@/components/ds/TestimonialsSection'
import { WhyEcotone } from '@/components/ds/WhyEcotone'
import { ExperienceCard } from '@/components/experience/ExperienceCard'
import { EcotoneButton } from '@/components/ui/EcotoneButton'
import { EcotoneCheckbox } from '@/components/ui/EcotoneCheckbox'
import { EcotoneExperienceContext } from '@/components/ui/EcotoneExperienceContext'
import { EcotoneFaqList } from '@/components/ui/EcotoneFaqList'
import { EcotoneMarketingConsent } from '@/components/ui/EcotoneMarketingConsent'
import { EcotoneSelectField } from '@/components/ui/EcotoneSelectField'
import { EcotoneTextField } from '@/components/ui/EcotoneTextField'
import { IconPlus } from '@/components/ds/icons'
import { EcotoneIconButton } from '@/components/ui/EcotoneIconButton'
import {
  DS_ARTICLES,
  DS_EXPERIENCE_CARDS,
  DS_FEATURED_QUOTES,
  DS_HOME_CONSERVATION_CARDS,
  DS_HOME_NATURE_CARDS,
  DS_MEDIA,
  DS_METRICS,
  DS_PARTNERS,
  DS_REVIEWS,
  DS_TECH,
} from '@/lib/ds/fixtures'
import { MARKETING_CONSENT_VERSION, type MarketingConsentSelection } from '@/lib/marketingConsent'
import type { PhoneFormValue } from '@/lib/phone/normalize'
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
  ['glass/nav-light-floating', 'var(--glass-nav-light-floating)'],
  ['glass/nav-dark-floating', 'var(--glass-nav-dark-floating)'],
  ['glass/nav-light-expanded', 'var(--glass-nav-light-expanded)'],
  ['glass/nav-dark-expanded', 'var(--glass-nav-dark-expanded)'],
]

const HIGHLIGHTS = ['3 Routes', '~10 Experiences', 'Max 8 per group', 'All inclusive']

function Specimen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="ds-preview__specimen">
      <p className="ds-preview__label">{label}</p>
      {children}
    </div>
  )
}

function FormsPreview() {
  const [checked, setChecked] = useState(false)
  const [consent, setConsent] = useState<MarketingConsentSelection | null>(null)
  const [route, setRoute] = useState('')

  return (
    <div className="ds-preview__form">
      <EcotoneTextField id="ds-name" label="Full name" placeholder="Enter value" />
      <EcotoneSelectField id="ds-route" label="Route" value={route} onChange={(event) => setRoute(event.target.value)}>
        <option value="camanti">Camanti</option>
        <option value="manu">Manu</option>
      </EcotoneSelectField>
      <EcotoneCheckbox label="I agree to the booking terms" checked={checked} onClick={() => setChecked((value) => !value)} />
      <EcotoneExperienceContext title="Manu Gradient Expedition" meta="4 days · 3 nights · Manu" />
      <EcotoneMarketingConsent value={consent} onChange={setConsent} version={MARKETING_CONSENT_VERSION} />
    </div>
  )
}

function DotsPreview({ surface }: { surface: 'light' | 'dark' }) {
  const [active, setActive] = useState(0)
  return <DotPagination count={3} active={active} onChange={setActive} surface={surface} />
}

function PhonePreview() {
  const [phone, setPhone] = useState<PhoneFormValue>({ countryId: '', customCode: '', phone: '' })
  return <InternationalPhoneField value={phone} onChange={setPhone} />
}

function SegmentPreview() {
  const [selected, setSelected] = useState('4 weeks')
  return (
    <div className="ds-preview__row">
      {['2 weeks', '4 weeks', '6 weeks'].map((label) => (
        <SegmentOption key={label} label={label} selected={selected === label} onClick={() => setSelected(label)} />
      ))}
    </div>
  )
}

function SegmentedControlPreview() {
  const [selected, setSelected] = useState('all')
  return (
    <SegmentedControl
      label="Experience category"
      value={selected}
      onChange={setSelected}
      options={[
        { value: 'all', label: 'All experiences', compactLabel: 'All' },
        { value: 'journeys', label: 'Journeys' },
        { value: 'learning', label: 'Experiential Learning' },
      ]}
    />
  )
}

const LODGE_NAV_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'research', label: 'Research' },
  { id: 'experiences', label: 'Experiences' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'faq', label: 'FAQ' },
] as const

const EXPERIENCE_DETAIL_NAV_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'itinerary', label: 'Itinerary' },
  { id: 'stay', label: 'Your stay' },
  { id: 'wildlife', label: 'Wildlife' },
  { id: 'inclusions', label: 'Inclusions' },
  { id: 'when', label: 'When to go' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'faq', label: 'FAQ' },
] as const

function NavStage({
  label,
  background = 'page',
  photo,
  expanded,
  mobile,
  children,
}: {
  label: string
  background?: 'page' | 'cream' | 'dark' | 'photo'
  photo?: string
  expanded?: boolean
  mobile?: boolean
  children: ReactNode
}) {
  return (
    <Specimen label={label}>
      <div
        className={[
          'ds-preview__nav-stage',
          background === 'cream' ? 'ds-preview__nav-stage--cream' : '',
          background === 'dark' ? 'ds-preview__nav-stage--dark' : '',
          background === 'photo' ? 'ds-preview__nav-stage--photo' : '',
          expanded ? 'ds-preview__nav-stage--expanded' : '',
          mobile ? 'ds-preview__nav-stage--mobile' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={photo ? { backgroundImage: `url(${photo})` } : undefined}
      >
        {children}
      </div>
    </Specimen>
  )
}

function AdaptiveNavPreview() {
  const [activeId, setActiveId] = useState('facilities')

  useEffect(() => {
    const update = () => {
      if (
        document.documentElement.classList.contains('ds-experience-nav-lock') ||
        document.querySelector('.ds-preview__nav-scroll .ds-experience-nav--expanded')
      ) {
        return
      }
      const bar = document.querySelector<HTMLElement>('.ds-preview__nav-scroll .ds-experience-nav__bar')
      const marker = (bar?.getBoundingClientRect().bottom ?? 96) + 12
      let current = 'overview'
      for (const section of LODGE_NAV_SECTIONS) {
        const node = document.getElementById(`adaptive-${section.id}`)
        if (node && node.getBoundingClientRect().top <= marker) current = section.id
      }
      setActiveId(current)
    }
    update()
    window.addEventListener('scroll', update, { passive: true, capture: true })
    return () => window.removeEventListener('scroll', update, { capture: true })
  }, [])

  return (
    <Specimen label="ExperienceNav / Interactive adaptive">
      <div className="ds-preview__nav-scroll">
        <ExperienceNav
          material="glass"
          floating
          contained
          tone="adaptive"
          title="Soqtapata Lodge"
          activeId={activeId}
          sections={LODGE_NAV_SECTIONS}
          label="Lodge sections"
        />
        <div id="adaptive-overview" className="ds-preview__nav-band ds-preview__nav-band--cream" data-nav-surface="light">
          <h3>Overview</h3>
          <p>Cream surface. Light Glass.</p>
        </div>
        <div id="adaptive-rooms" className="ds-preview__nav-band" data-nav-surface="light">
          <h3>Rooms</h3>
          <p>Light page surface.</p>
        </div>
        <div
          id="adaptive-facilities"
          className="ds-preview__nav-band ds-preview__nav-band--photo"
          data-nav-surface="light"
          style={{ backgroundImage: `url(${DS_MEDIA.panorama})` }}
        >
          <h3>Facilities</h3>
          <p>Photographic content on a light semantic surface.</p>
        </div>
        <div id="adaptive-research" className="ds-preview__nav-band ds-preview__nav-band--dark" data-nav-surface="dark">
          <h3>Research</h3>
          <p>Dark surface. Dark Glass. Active section stays independent of tone.</p>
        </div>
        <div id="adaptive-experiences" className="ds-preview__nav-band" data-nav-surface="light">
          <h3>Experiences</h3>
          <p>Return to a light surface.</p>
        </div>
        <div id="adaptive-reviews" className="ds-preview__nav-band ds-preview__nav-band--dark" data-nav-surface="dark">
          <h3>Reviews</h3>
          <p>Dark reviews surface.</p>
        </div>
        <div id="adaptive-faq" className="ds-preview__nav-band ds-preview__nav-band--cream" data-nav-surface="light">
          <h3>FAQ</h3>
          <p>Cream FAQ surface.</p>
        </div>
      </div>
    </Specimen>
  )
}

const ARTICLE_MODULE_KINDS: ArticleModuleKind[] = [
  'rich-text',
  'image-landscape',
  'image-portrait',
  'video',
  'gallery',
  'pull-quote',
  'data-highlight',
  'table',
  'references',
  'related-experience',
  'related-lodge',
  'editorial-split',
  'conversion-banner',
]

const LEAD_CONTEXTS: LeadCaptureContext[] = ['experience', 'personalised', 'conservation', 'campaign']
const CONFIRM_CONTEXTS: LeadConfirmationContext[] = ['experience', 'personalised', 'conservation', 'campaign']

export function DesignSystemPreview({ viewport }: { viewport: 'desktop' | 'mobile' }) {
  const isMobile = viewport === 'mobile'
  const herpiro = DS_PARTNERS[0]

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
        <p>The reusable control is a 44×44 target with a 36px circle. Dark specimens sit on a preview surface only.</p>
        <div className="ds-preview__row">
          <Specimen label="Light">
            <EcotoneIconButton surface="light" aria-label="Add light" icon={<IconPlus tone="light" size={24} />} />
          </Specimen>
          <Specimen label="Dark">
            <div className="ds-preview__surface ds-preview__surface--inverse">
              <EcotoneIconButton surface="dark" aria-label="Add dark" icon={<IconPlus size={24} />} />
            </div>
          </Specimen>
          <Specimen label="Accent">
            <EcotoneIconButton surface="accent" aria-label="Add accent" icon={<IconPlus tone="light" size={24} />} />
          </Specimen>
          <Specimen label="Clear">
            <EcotoneIconButton surface="clear" aria-label="Add clear" icon={<IconPlus size={24} />} />
          </Specimen>
          <Specimen label="Clear dark">
            <div className="ds-preview__surface ds-preview__surface--inverse">
              <EcotoneIconButton surface="clear-dark" aria-label="Add clear dark" icon={<IconPlus tone="light" size={24} />} />
            </div>
          </Specimen>
          <Specimen label="On cream">
            <div className="ds-preview__surface ds-preview__surface--cream">
              <EcotoneIconButton surface="on-cream" aria-label="Add on cream" icon={<IconPlus size={24} />} />
            </div>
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
            <div className="ds-preview__row ds-preview__surface ds-preview__surface--cream">
              <EcotoneTextLink href={DS_ROUTES.about} surface="cream">
                Learn more
              </EcotoneTextLink>
              <EcotoneTextLink href={DS_ROUTES.about} intent="contextual" surface="cream">
                Learn more
              </EcotoneTextLink>
            </div>
          </Specimen>
          <Specimen label="Dark / Commercial and contextual">
            <div className="ds-preview__row ds-preview__surface ds-preview__surface--inverse">
              <EcotoneTextLink href={DS_ROUTES.about} surface="dark">
                Learn more
              </EcotoneTextLink>
              <EcotoneTextLink href={DS_ROUTES.about} intent="contextual" surface="dark">
                Learn more
              </EcotoneTextLink>
            </div>
          </Specimen>
          <Specimen label="Inline">
            <p className="ds-body">
              By booking, you agree to our{' '}
              <EcotoneTextLink href={DS_ROUTES.terms} intent="contextual" surface="light" inline>
                Terms & Conditions.
              </EcotoneTextLink>
            </p>
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section" id="primitives">
        <h2>Divider, HighlightGroup, ScrollCue, DotPagination, ArtDirectedImage</h2>
        <div className="ds-preview__stack">
          <Specimen label="Divider / Light">
            <div style={{ width: 320 }}>
              <Divider />
            </div>
          </Specimen>
          <Specimen label="Divider / Dark">
            <div className="ds-preview__surface ds-preview__surface--inverse" style={{ width: 320 }}>
              <Divider surface="dark" />
            </div>
          </Specimen>
          <Specimen label="HighlightGroup / Light">
            <HighlightGroup items={HIGHLIGHTS} />
          </Specimen>
          <Specimen label="HighlightGroup / Dark">
            <div className="ds-preview__surface ds-preview__surface--inverse">
              <HighlightGroup tone="dark" items={HIGHLIGHTS} />
            </div>
          </Specimen>
          <div className="ds-preview__row">
            <Specimen label="ScrollCue / Light / Start">
              <ScrollCue />
            </Specimen>
            <Specimen label="ScrollCue / Light / End">
              <ScrollCue motion="end" />
            </Specimen>
            <Specimen label="ScrollCue / Light / Reduced">
              <ScrollCue motion="reduced" />
            </Specimen>
            <Specimen label="ScrollCue / Dark / Start">
              <div className="ds-preview__surface ds-preview__surface--inverse">
                <ScrollCue tone="dark" />
              </div>
            </Specimen>
            <Specimen label="ScrollCue / Dark / End">
              <div className="ds-preview__surface ds-preview__surface--inverse">
                <ScrollCue tone="dark" motion="end" />
              </div>
            </Specimen>
            <Specimen label="ScrollCue / Dark / Reduced">
              <div className="ds-preview__surface ds-preview__surface--inverse">
                <ScrollCue tone="dark" motion="reduced" />
              </div>
            </Specimen>
          </div>
          <div className="ds-preview__row">
            <Specimen label="DotPagination / Light">
              <DotsPreview surface="light" />
            </Specimen>
            <Specimen label="DotPagination / Dark">
              <div className="ds-preview__surface ds-preview__surface--inverse">
                <DotsPreview surface="dark" />
              </div>
            </Specimen>
          </div>
          <div className="ds-preview__row">
            <Specimen label="ArtDirectedImage / 5:4">
              <ArtDirectedImage src={DS_MEDIA.editorial} alt="Lodge overlooking the forest" ratio="5:4" />
            </Specimen>
            <Specimen label="ArtDirectedImage / 4:3">
              <ArtDirectedImage src={DS_MEDIA.editorial} alt="Lodge overlooking the forest" ratio="4:3" />
            </Specimen>
          </div>
        </div>
      </section>

      <section className="ds-preview__section" id="feature-item">
        <h2>FeatureItem</h2>
        <div className="ds-preview__stack">
          <div className="ds-preview__row">
            <Specimen label="Grid / Icon / Light">
              <FeatureItem title="Feature title" body="Short supporting description for this feature." />
            </Specimen>
            <Specimen label="Grid / Icon / Dark">
              <div className="ds-preview__surface ds-preview__surface--inverse">
                <FeatureItem title="Feature title" body="Short supporting description for this feature." surface="dark" />
              </div>
            </Specimen>
            <Specimen label="Grid / Number / Light">
              <FeatureItem layout="grid" leading="number" title="Feature title" body="Short supporting description for this feature." />
            </Specimen>
            <Specimen label="Grid / Number / Dark">
              <div className="ds-preview__surface ds-preview__surface--inverse">
                <FeatureItem layout="grid" leading="number" surface="dark" title="Feature title" body="Short supporting description for this feature." />
              </div>
            </Specimen>
            <Specimen label="Grid / None / Light">
              <FeatureItem layout="grid" leading="none" title="Feature title" body="Short supporting description for this feature." />
            </Specimen>
            <Specimen label="Grid / None / Dark">
              <div className="ds-preview__surface ds-preview__surface--inverse">
                <FeatureItem layout="grid" leading="none" surface="dark" title="Feature title" body="Short supporting description for this feature." />
              </div>
            </Specimen>
            <Specimen label="List / Icon / Light">
              <FeatureItem layout="list" title="Feature title" body="Short supporting description for this feature." />
            </Specimen>
            <Specimen label="List / Icon / Dark">
              <div className="ds-preview__surface ds-preview__surface--inverse">
                <FeatureItem layout="list" surface="dark" title="Feature title" body="Short supporting description for this feature." />
              </div>
            </Specimen>
            <Specimen label="List / Number / Light">
              <FeatureItem layout="list" leading="number" title="Feature title" body="Short supporting description for this feature." />
            </Specimen>
            <Specimen label="List / None / Light">
              <FeatureItem layout="list" leading="none" title="Feature title" body="Short supporting description for this feature." />
            </Specimen>
            <Specimen label="Step / Icon / Light">
              <FeatureItem layout="step" title="Feature title" body="Short supporting description for this feature." />
            </Specimen>
            <Specimen label="Step / Icon / Dark">
              <div className="ds-preview__surface ds-preview__surface--inverse">
                <FeatureItem layout="step" surface="dark" title="Feature title" body="Short supporting description for this feature." />
              </div>
            </Specimen>
            <Specimen label="Step / Number / Light">
              <FeatureItem layout="step" leading="number" title="Feature title" body="Short supporting description for this feature." />
            </Specimen>
            <Specimen label="Step / None / Light">
              <FeatureItem layout="step" leading="none" title="Feature title" body="Short supporting description for this feature." />
            </Specimen>
          </div>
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
        <p>Standard is the catalogue card with a category label. Editorial is the larger homepage rail card without a category label. Rail is the legacy compact layout. The production listing variant stays on current listing pages.</p>
        <div className="ds-preview__row">
          <Specimen label="Standard / Default">
            <ExperienceCard card={DS_EXPERIENCE_CARDS[1]} layout="standard" />
          </Specimen>
          <Specimen label="Standard / Cream">
            <ExperienceCard card={DS_EXPERIENCE_CARDS[1]} layout="standard" surface="cream" />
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
              surface="cream"
              title={DS_TECH[0].title}
              description={DS_TECH[0].description}
              imageUrl={DS_TECH[0].imageUrl}
              imageAlt={DS_TECH[0].imageAlt}
            />
          </Specimen>
          <Specimen label="Interactive / Photo / Dark">
            <InteractiveCard
              layout="photo"
              action="none"
              surface="dark"
              title="Conservation in action"
              description="Discover the research behind our field programmes."
              imageUrl={DS_MEDIA.conservation}
              imageAlt="Field team in the forest"
            />
          </Specimen>
          <Specimen label="Interactive / Editorial / Dark">
            <InteractiveCard
              layout="editorial"
              action="reveal"
              surface="dark"
              eyebrow="SOQTAPATA · SCIENCE & DATA"
              title="Discover the research behind your stay."
              description="Explore Soqtapata’s research projects, biodiversity monitoring and conservation work."
              modalActionHref={DS_ROUTES.lodges.soqtapata}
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

      <section className="ds-preview__section" id="partners-artwork">
        <h2>PartnerLogoArtwork</h2>
        <p>Default is desaturated. Hover and touch restore original colour. Mobile uses the original full-colour treatment.</p>
        <div className="ds-preview__partner-states">
          <Specimen label="Default">
            <PartnerLogoArtwork partner={herpiro} />
          </Specimen>
          <Specimen label="Hover">
            <PartnerLogoArtwork partner={herpiro} state="hover" />
          </Specimen>
          <Specimen label="Touch">
            <PartnerLogoArtwork partner={herpiro} state="touch" />
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section" id="forms">
        <h2>Forms and FAQ</h2>
        <p>Existing form and FAQ components are reused. No third accordion is introduced.</p>
        <div className="ds-preview__stack">
          <Specimen label="TextField, SelectField, Checkbox, ExperienceContext, MarketingConsent">
            <FormsPreview />
          </Specimen>
          <Specimen label="FAQ">
            <EcotoneFaqList
              items={[
                { question: 'What is included?', answer: 'Guides, meals and conservation contributions for the selected experience.' },
                { question: 'How large are the groups?', answer: 'Groups stay small, with a maximum of eight guests.' },
              ]}
            />
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section ds-preview__section--bleed" id="header">
        <h2>Header, GlobalMenu and Footer</h2>
        <p>Header and GlobalMenu remain pending a separate Figma review. Footer stays available for comparison.</p>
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
        <h2>Experience Collection, Technology, Why Ecotone, Latest, Booking, Partners, Testimonials</h2>
        <ExperienceCollection
          groups={[
            {
              title: 'Nature journeys',
              href: DS_ROUTES.experiences,
              linkLabel: 'View all nature journeys',
              cards: DS_HOME_NATURE_CARDS,
            },
            {
              title: 'Conservation & field learning',
              href: DS_ROUTES.experiencesDetail.conservationSeason,
              linkLabel: 'View all programmes',
              cards: DS_HOME_CONSERVATION_CARDS,
            },
          ]}
        />
        <TechnologyCollection cards={DS_TECH} />
        <WhyEcotone />
        <LatestFromEcotone articles={DS_ARTICLES} />
        <BookingConversion imageUrl={DS_MEDIA.panorama} />
        <PartnersSection partners={DS_PARTNERS} />
        <TestimonialsSection reviews={DS_REVIEWS} quotes={DS_FEATURED_QUOTES} />
        <TestimonialsSection surface="dark" reviews={DS_REVIEWS} quotes={DS_FEATURED_QUOTES} />
      </section>

      <section className="ds-preview__section" id="remaining-primitives">
        <h2>Glass, ExperienceNav, SegmentOption, AccordionGroup, PartnerLogo</h2>
        <div className="ds-preview__stack">
          <div className="ds-preview__row">
            <Specimen label="Glass / Light / Translucent">
              <div className="ds-preview__surface" style={{ background: '#7d8b72', padding: 24 }}>
                <Glass tone="light" material="translucent">
                  <p className="ds-body">Light translucent</p>
                </Glass>
              </div>
            </Specimen>
            <Specimen label="Glass / Dark / Translucent">
              <div className="ds-preview__surface" style={{ background: '#3d4a38', padding: 24 }}>
                <Glass tone="dark" material="translucent">
                  <p style={{ color: '#fff', margin: 0 }}>All photos</p>
                </Glass>
              </div>
            </Specimen>
            <Specimen label="Glass / Light / Solid">
              <Glass tone="light" material="solid">
                <p className="ds-body">Light solid</p>
              </Glass>
            </Specimen>
            <Specimen label="Glass / Dark / Solid">
              <div className="ds-preview__surface ds-preview__surface--inverse">
                <Glass tone="dark" material="solid">
                  <p style={{ color: '#ece5d5', margin: 0 }}>Dark solid</p>
                </Glass>
              </div>
            </Specimen>
            <Specimen label="Glass / Light / Navigation">
              <Glass tone="light" material="navigation">
                <p className="ds-body">Navigation</p>
              </Glass>
            </Specimen>
            <Specimen label="Glass / Light / NavigationFloating">
              <div className="ds-preview__surface" style={{ background: `center / cover url(${DS_MEDIA.panorama})`, padding: 24 }}>
                <Glass tone="light" material="navigation-floating">
                  <p className="ds-body" style={{ padding: 16 }}>Navigation floating</p>
                </Glass>
              </div>
            </Specimen>
            <Specimen label="Glass / Dark / NavigationFloating">
              <div className="ds-preview__surface ds-preview__surface--inverse" style={{ padding: 24 }}>
                <Glass tone="dark" material="navigation-floating">
                  <p style={{ color: '#ece5d5', margin: 0, padding: 16 }}>Navigation floating</p>
                </Glass>
              </div>
            </Specimen>
            <Specimen label="Glass / Light / NavigationExpanded">
              <div className="ds-preview__surface" style={{ background: `center / cover url(${DS_MEDIA.editorial})`, padding: 24 }}>
                <Glass tone="light" material="navigation-expanded">
                  <p className="ds-body" style={{ padding: 16 }}>Navigation expanded</p>
                </Glass>
              </div>
            </Specimen>
            <Specimen label="Glass / Dark / NavigationExpanded">
              <div className="ds-preview__surface ds-preview__surface--inverse" style={{ padding: 24 }}>
                <Glass tone="dark" material="navigation-expanded">
                  <p style={{ color: '#ece5d5', margin: 0, padding: 16 }}>Navigation expanded</p>
                </Glass>
              </div>
            </Specimen>
          </div>
          <Specimen label="ExperienceNav / Regular">
            <ExperienceNav />
          </Specimen>
          <Specimen label="ExperienceNav / Solid">
            <ExperienceNav material="solid" />
          </Specimen>
          <Specimen label="ExperienceNav / Mobile expanded">
            <ExperienceNav defaultExpanded />
          </Specimen>
          <NavStage label="ExperienceNav / Lodge desktop / Light" background="photo" photo={DS_MEDIA.panorama}>
            <ExperienceNav
              material="glass"
              tone="light"
              title="Soqtapata Lodge"
              activeId="facilities"
              sections={LODGE_NAV_SECTIONS}
              label="Lodge sections"
            />
          </NavStage>
          <NavStage label="ExperienceNav / Lodge desktop / Dark" background="dark">
            <ExperienceNav
              material="glass"
              tone="dark"
              title="Soqtapata Lodge"
              activeId="research"
              sections={LODGE_NAV_SECTIONS}
              label="Lodge sections"
            />
          </NavStage>
          <NavStage label="ExperienceNav / Lodge mobile / Light collapsed" background="photo" photo={DS_MEDIA.editorial} mobile>
            <ExperienceNav
              material="glass"
              tone="light"
              title="Soqtapata Lodge"
              activeId="facilities"
              sections={LODGE_NAV_SECTIONS}
              label="Lodge sections"
            />
          </NavStage>
          <NavStage label="ExperienceNav / Lodge mobile / Light expanded" background="photo" photo={DS_MEDIA.editorial} expanded mobile>
            <ExperienceNav
              material="glass"
              tone="light"
              title="Soqtapata Lodge"
              activeId="facilities"
              sections={LODGE_NAV_SECTIONS}
              defaultExpanded
              contained
              label="Lodge sections"
            />
          </NavStage>
          <NavStage label="ExperienceNav / Lodge mobile / Dark collapsed" background="dark" mobile>
            <ExperienceNav
              material="glass"
              tone="dark"
              title="Soqtapata Lodge"
              activeId="research"
              sections={LODGE_NAV_SECTIONS}
              label="Lodge sections"
            />
          </NavStage>
          <NavStage label="ExperienceNav / Lodge mobile / Dark expanded" background="dark" expanded mobile>
            <ExperienceNav
              material="glass"
              tone="dark"
              title="Soqtapata Lodge"
              activeId="research"
              sections={LODGE_NAV_SECTIONS}
              defaultExpanded
              contained
              label="Lodge sections"
            />
          </NavStage>
          <NavStage label="ExperienceNav / Experience desktop / Light" background="cream">
            <ExperienceNav
              material="glass"
              tone="light"
              title="Soqtapata Pristine Immersion"
              duration="3 days · 2 nights"
              durationCompact="3D/2N"
              activeId="itinerary"
              sections={EXPERIENCE_DETAIL_NAV_SECTIONS}
              label="Experience sections"
            />
          </NavStage>
          <NavStage label="ExperienceNav / Experience desktop / Dark" background="dark">
            <ExperienceNav
              material="glass"
              tone="dark"
              title="Soqtapata Pristine Immersion"
              duration="3 days · 2 nights"
              durationCompact="3D/2N"
              activeId="itinerary"
              sections={EXPERIENCE_DETAIL_NAV_SECTIONS}
              label="Experience sections"
            />
          </NavStage>
          <NavStage label="ExperienceNav / Experience mobile / Light collapsed" background="photo" photo={DS_MEDIA.why} mobile>
            <ExperienceNav
              material="glass"
              tone="light"
              title="Soqtapata Pristine Immersion"
              duration="3 days · 2 nights"
              durationCompact="3D/2N"
              activeId="itinerary"
              sections={EXPERIENCE_DETAIL_NAV_SECTIONS}
              label="Experience sections"
            />
          </NavStage>
          <NavStage label="ExperienceNav / Experience mobile / Light expanded" background="photo" photo={DS_MEDIA.why} expanded mobile>
            <ExperienceNav
              material="glass"
              tone="light"
              title="Soqtapata Pristine Immersion"
              duration="3 days · 2 nights"
              durationCompact="3D/2N"
              activeId="itinerary"
              sections={EXPERIENCE_DETAIL_NAV_SECTIONS}
              defaultExpanded
              contained
              label="Experience sections"
            />
          </NavStage>
          <NavStage label="ExperienceNav / Experience mobile / Dark collapsed" background="dark" mobile>
            <ExperienceNav
              material="glass"
              tone="dark"
              title="Soqtapata Pristine Immersion"
              duration="3 days · 2 nights"
              durationCompact="3D/2N"
              activeId="itinerary"
              sections={EXPERIENCE_DETAIL_NAV_SECTIONS}
              label="Experience sections"
            />
          </NavStage>
          <NavStage label="ExperienceNav / Experience mobile / Dark expanded" background="dark" expanded mobile>
            <ExperienceNav
              material="glass"
              tone="dark"
              title="Soqtapata Pristine Immersion"
              duration="3 days · 2 nights"
              durationCompact="3D/2N"
              activeId="itinerary"
              sections={EXPERIENCE_DETAIL_NAV_SECTIONS}
              defaultExpanded
              contained
              label="Experience sections"
            />
          </NavStage>
          <AdaptiveNavPreview />
          <Specimen label="SegmentOption">
            <SegmentPreview />
          </Specimen>
          <Specimen label="SegmentedControl">
            <SegmentedControlPreview />
          </Specimen>
          <Specimen label="AccordionGroup">
            <AccordionGroup
              items={[
                { question: 'Are wildlife sightings guaranteed?', answer: 'No. Sightings are never guaranteed.' },
                { question: 'What is included in the experience?', answer: 'Guides, meals and conservation contributions.' },
              ]}
            />
          </Specimen>
          <div className="ds-preview__row">
            <Specimen label="PartnerLogo / Placeholder">
              <PartnerLogo />
            </Specimen>
            <Specimen label="PartnerLogo / Artwork">
              <PartnerLogo partner={herpiro} />
            </Specimen>
          </div>
        </div>
      </section>

      <section className="ds-preview__section" id="remaining-cards">
        <h2>ResearchEvidenceCard, JourneyCard, LodgeJourneyCard, OvernightStay, ArticleCard</h2>
        <div className="ds-preview__row">
          <Specimen label="Evidence / Metric / Wide">
            <ResearchEvidenceCard />
          </Specimen>
          <Specimen label="Evidence / Metric / Standard">
            <ResearchEvidenceCard size="standard" />
          </Specimen>
          <Specimen label="Evidence / Research / Wide">
            <ResearchEvidenceCard kind="research" size="wide" title="Wildlife monitoring & tracking" body="Camera traps and bioacoustic monitoring." />
          </Specimen>
          <Specimen label="JourneyCard / Extended">
            <JourneyCard
              imageUrl="/ds/journey/conservation.jpg"
              imageAlt="Field research"
              title="Conservation in action"
              description="Discover the research behind our field programmes."
              actionLabel="Explore day"
            />
          </Specimen>
          <Specimen label="JourneyCard / Compact">
            <JourneyCard
              density="compact"
              imageUrl="/ds/journey/conservation.jpg"
              imageAlt="Field research"
              title="Conservation in action"
              description="Discover the research behind our field programmes."
              actionLabel="Explore day"
            />
          </Specimen>
          <Specimen label="LodgeJourneyCard / Single">
            <LodgeJourneyCard href={DS_ROUTES.lodges.soqtapata} />
          </Specimen>
          <Specimen label="LodgeJourneyCard / Text first">
            <LodgeJourneyCard href={DS_ROUTES.lodges.soqtapata} layout="text-first" />
          </Specimen>
          <Specimen label="OvernightStay">
            <OvernightStay />
          </Specimen>
          <Specimen label="ArticleCard">
            <ArticleCard
              href={DS_ROUTES.journal}
              metadata="Conservation · 5 min read"
              title="Travel, Explore & Learn: Discover regenerative ecotourism in Peru with Ecotone"
              imageUrl="/ds/article/cover.jpg"
              imageAlt="River at dusk"
            />
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section ds-preview__section--bleed" id="remaining-patterns">
        <h2>Feature strips, MediaRail, ArticleHero, ConversionBanner, InclusionComparison</h2>
        <Specimen label="ExperienceFeatureStrip">
          <FeatureStrip items={EXPERIENCE_FEATURE_STRIP} />
        </Specimen>
        <Specimen label="LodgeFeatureStrip">
          <FeatureStrip items={LODGE_FEATURE_STRIP} />
        </Specimen>
        <Specimen label="MediaRail">
          <MediaRail
            items={[
              { title: 'Wildlife monitoring.', body: 'Camera traps and field surveys.', imageUrl: '/ds/journey/conservation.jpg', imageAlt: 'Field team' },
              { title: 'Forest restoration.', body: 'Nursery work and habitat recovery.', imageUrl: '/ds/experience/forest.jpg', imageAlt: 'Forest' },
            ]}
          />
        </Specimen>
        <Specimen label="ArticleHero">
          <ArticleHero />
        </Specimen>
        <div className="ds-preview__stack" style={{ padding: 24 }}>
          <Specimen label="ConversionBanner">
            <ConversionBanner />
          </Specimen>
          <Specimen label="InclusionComparison / Conservation / Compact">
            <InclusionComparison compact containedModal />
          </Specimen>
          <Specimen label="InclusionComparison / Experience / Compact">
            <InclusionComparison
              compact
              containedModal
              included={[
                { title: 'Private transport', body: 'From and to Cusco.' },
                { title: 'Accommodation', body: 'Room or private cabins, as described in the programme.' },
                { title: 'Full board', body: 'All meals, with options for dietary restrictions.' },
                { title: 'Expert guiding', body: 'Guides prepared to lead groups of up to 8 people.' },
                { title: 'Activities & equipment', body: 'Lodge activities, rubber boots and entrance fees.' },
                { title: 'CIDS research station visit' },
              ]}
              excluded={[
                { title: 'Travel insurance (recommended)' },
                { title: 'Special or technical clothing' },
                { title: 'Other additional or after-hours transportation' },
                { title: 'Liquor or other products from our store' },
                { title: 'Gratuities for the guide and driver' },
                { title: 'International or domestic flights to Cusco' },
                { title: 'Personal medication and first-aid items' },
                { title: 'Laundry services' },
              ]}
            />
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section" id="remaining-forms">
        <h2>InternationalPhoneField, ConnectWithUs, EnquirySummary, SuccessIndicator</h2>
        <div className="ds-preview__stack">
          <Specimen label="InternationalPhoneField">
            <PhonePreview />
          </Specimen>
          <Specimen label="ConnectWithUs">
            <ConnectWithUs />
          </Specimen>
          <Specimen label="EnquirySummary">
            <EnquirySummary />
          </Specimen>
          <Specimen label="SuccessIndicator">
            <SuccessIndicator />
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section" id="article-modules">
        <h2>ArticleModule</h2>
        <div className="ds-preview__stack">
          {ARTICLE_MODULE_KINDS.map((kind) => (
            <Specimen key={kind} label={`ArticleModule / ${kind}`}>
              <ArticleModule kind={kind} />
            </Specimen>
          ))}
        </div>
      </section>

      <section className="ds-preview__section" id="overlays">
        <h2>LeadCapture, LeadConfirmation, ProgrammeDetail, TravellerGuide</h2>
        <p>Preview-only fixtures. Forms do not submit leads. Overlay states stay contained for review.</p>
        <div className="ds-preview__stack">
          {LEAD_CONTEXTS.map((context) => (
            <Specimen key={context} label={`LeadCapture / ${context}`}>
              <div className="ds-preview__dialog-host">
                <LeadCapture context={context} contained />
              </div>
            </Specimen>
          ))}
          {CONFIRM_CONTEXTS.map((context) => (
            <Specimen key={context} label={`LeadConfirmation / ${context}`}>
              <div className="ds-preview__dialog-host">
                <LeadConfirmation context={context} contained />
              </div>
            </Specimen>
          ))}
          <Specimen label="ProgrammeDetail / How it works">
            <div className="ds-preview__dialog-host">
              <ProgrammeDetail topic="how-it-works" contained />
            </div>
          </Specimen>
          <Specimen label="ProgrammeDetail / Typical day">
            <div className="ds-preview__dialog-host">
              <ProgrammeDetail topic="typical-day" contained />
            </div>
          </Specimen>
          <Specimen label="TravellerGuide / Peru">
            <div className="ds-preview__dialog-host">
              <TravellerGuide topic="peru" contained />
            </div>
          </Specimen>
          <Specimen label="TravellerGuide / Packing">
            <div className="ds-preview__dialog-host">
              <TravellerGuide topic="packing" contained />
            </div>
          </Specimen>
          <Specimen label="TravellerGuide / Cusco">
            <div className="ds-preview__dialog-host">
              <TravellerGuide topic="cusco" contained />
            </div>
          </Specimen>
        </div>
      </section>

      <section className="ds-preview__section ds-preview__section--bleed" id="page-sections">
        <h2>Experience, programme, lodge, about and territory sections</h2>
        <ExperienceCommercialHero />
        <ExperienceFAQ />
        <ExperienceInclusions />
        <ExperienceTerms />
        <ExperienceAccommodation />
        <BeforeYouGo contained />
        <LearningOutcomes />
        <ProgrammeAccess duration="fixed" contained />
        <ProgrammeAccess duration="multiple" contained />
        <ProgrammeOverview contained />
        <ResearchProjects />
        <ProgrammeDepartures />
        <ProgrammeDepartures defaultExpanded />
        <LodgeAccommodation />
        <LodgeFacilities />
        <LodgeFAQ />
        <LodgeInclusions />
        <LodgeLocation mapsHref="https://maps.app.goo.gl/hm8f3Njrq74612ZM6" />
        <LodgeScience />
        <AboutBCorp />
        <AboutImpact />
        <AboutPrinciples />
        <AboutTeam />
        <ExploreTerritory section="territory" />
        <ExploreTerritory section="corridors" />
        <ExploreTerritory section="gradient" />
        <ExploreTerritory section="biodiversity" />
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
