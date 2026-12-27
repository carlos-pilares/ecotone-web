'use client'

import { Divider } from '@/components/ds/Divider'
import { IconChevronLeftDark, IconChevronRightDark } from '@/components/ds/icons'
import { EcotoneIconButton } from '@/components/ui/EcotoneIconButton'

import './ds.css'

export function OverlayNav({
  label,
  canPrev,
  canNext,
  onPrev,
  onNext,
}: {
  label: string
  canPrev: boolean
  canNext: boolean
  onPrev: () => void
  onNext: () => void
}) {
  return (
    <div className="ds-overlay-nav">
      <Divider />
      <div className="ds-overlay-nav__row">
        <p>{label}</p>
        <div className="ds-overlay-nav__controls">
          <EcotoneIconButton
            surface="clear"
            aria-label="Previous"
            disabled={!canPrev}
            onClick={onPrev}
            icon={<IconChevronLeftDark />}
          />
          <EcotoneIconButton
            surface="clear"
            aria-label="Next"
            disabled={!canNext}
            onClick={onNext}
            icon={<IconChevronRightDark />}
          />
        </div>
      </div>
    </div>
  )
}
