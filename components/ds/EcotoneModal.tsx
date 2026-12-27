'use client'

import { useEffect, useId, useRef } from 'react'

import { EcotoneButtonLink } from '@/components/ui/EcotoneButton'
import { EcotoneIconButton } from '@/components/ui/EcotoneIconButton'

import './ds.css'

export function EcotoneModal({
  open,
  onClose,
  title,
  description,
  imageUrl,
  imageAlt,
  actionLabel,
  actionHref,
  contained = false,
}: {
  open: boolean
  onClose: () => void
  title: string
  description: string
  imageUrl?: string
  imageAlt?: string
  actionLabel?: string
  actionHref?: string
  contained?: boolean
}) {
  const titleId = useId()
  const descriptionId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    if (!contained) document.body.style.overflow = 'hidden'

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (!contained) document.body.style.overflow = ''
      previous?.focus()
    }
  }, [open, onClose, contained])

  if (!open) return null

  return (
    <div className={['ds-modal', contained ? 'ds-modal--contained' : ''].filter(Boolean).join(' ')}>
      <button type="button" className="ds-modal__scrim" aria-label="Close dialog" onClick={onClose} />
      <div
        className="ds-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        ref={dialogRef}
      >
        <div className="ds-modal__header">
          <EcotoneIconButton ref={closeRef} surface="light" aria-label="Close" onClick={onClose} />
        </div>
        <h2 id={titleId} className="ds-modal__title">
          {title}
        </h2>
        <p id={descriptionId} className="ds-modal__desc">
          {description}
        </p>
        {imageUrl ? (
          <div className="ds-modal__media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl} alt={imageAlt ?? ''} />
          </div>
        ) : null}
        {actionLabel && actionHref ? <EcotoneButtonLink href={actionHref}>{actionLabel}</EcotoneButtonLink> : null}
      </div>
    </div>
  )
}
