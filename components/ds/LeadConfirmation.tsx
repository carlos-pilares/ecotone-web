'use client'

import { ConnectWithUs } from '@/components/ds/ConnectWithUs'
import { Divider } from '@/components/ds/Divider'
import { DsDialog } from '@/components/ds/DsDialog'
import { EnquirySummary } from '@/components/ds/EnquirySummary'
import { SuccessIndicator } from '@/components/ds/SuccessIndicator'
import { EcotoneButton, EcotoneButtonLink } from '@/components/ui/EcotoneButton'
import { DS_ROUTES } from '@/lib/ds/routes'

import './ds.css'

export type LeadConfirmationContext = 'experience' | 'personalised' | 'conservation' | 'campaign'

const COPY: Record<
  LeadConfirmationContext,
  {
    title: string
    rows: { label: string; value: string }[]
    primary: string
    primaryHref: string
    secondary?: boolean
  }
> = {
  experience: {
    title: 'Soqtapata Pristine Immersion',
    rows: [
      { label: 'Duration', value: '3 days · 2 nights' },
      { label: 'Travel period', value: 'July 2027' },
      { label: 'Travellers', value: '2 travellers' },
    ],
    primary: 'Explore your experience',
    primaryHref: DS_ROUTES.experiencesDetail.soqtapata,
    secondary: true,
  },
  personalised: {
    title: 'Your personalised journey',
    rows: [
      { label: 'Travelling as', value: 'Family' },
      { label: 'Travel period', value: 'Jul–Sep 2027' },
      { label: 'Travellers', value: '4 travellers' },
    ],
    primary: 'Explore our experiences',
    primaryHref: DS_ROUTES.experiences,
  },
  conservation: {
    title: 'Conservation Season · MLC',
    rows: [
      { label: 'Duration', value: '4 weeks' },
      { label: 'Travel period', value: 'Apr–Jun 2027' },
      { label: 'Travellers', value: '1 traveller' },
    ],
    primary: 'View the full programme',
    primaryHref: DS_ROUTES.experiencesDetail.conservationSeason,
    secondary: true,
  },
  campaign: {
    title: 'Manu Field Crew 2027',
    rows: [
      { label: 'Duration', value: '4 weeks' },
      { label: 'Travel period', value: 'Apr–Jun 2027' },
      { label: 'Travellers', value: '1 traveller' },
    ],
    primary: 'View the full programme',
    primaryHref: DS_ROUTES.experiencesDetail.conservationSeason,
    secondary: true,
  },
}

export function LeadConfirmation({
  context = 'experience',
  open = true,
  contained = false,
  onClose,
}: {
  context?: LeadConfirmationContext
  open?: boolean
  contained?: boolean
  onClose?: () => void
}) {
  const copy = COPY[context]

  return (
    <DsDialog
      open={open}
      onClose={onClose ?? (() => undefined)}
      title="Your journey starts here."
      lead={<SuccessIndicator />}
      contained={contained}
      align="center"
      size="confirm"
    >
      <div className="ds-lead-confirm">
        <p className="ds-lead-confirm__thanks">Thank you, Alex. We’ve received your enquiry.</p>
        <EnquirySummary title={copy.title} rows={copy.rows} />
        <div className="ds-lead-confirm__actions">
          <EcotoneButtonLink href={copy.primaryHref} className="ec-btn--block">
            {copy.primary}
          </EcotoneButtonLink>
          {copy.secondary ? (
            <EcotoneButton variant="secondary" className="ec-btn--block">
              Check availability & book
            </EcotoneButton>
          ) : null}
        </div>
        <Divider />
        <ConnectWithUs />
      </div>
    </DsDialog>
  )
}
