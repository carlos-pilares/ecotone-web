'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'

import { EcotoneIconButton } from '@/components/ui/EcotoneIconButton'

import './ds.css'

export function DsDialog({
  open,
  onClose,
  eyebrow,
  title,
  lead,
  children,
  footer,
  contained = false,
  wide = false,
  align = 'start',
  size = 'default',
}: {
  open: boolean
  onClose: () => void
  eyebrow?: string
  title: string
  lead?: ReactNode
  children: ReactNode
  footer?: ReactNode
  contained?: boolean
  wide?: boolean
  align?: 'start' | 'center'
  size?: 'default' | 'confirm' | 'lead'
}) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    if (!contained) document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (!contained) document.body.style.overflow = ''
      previous?.focus()
    }
  }, [contained, onClose, open])

  if (!open) return null

  return (
    <div className={['ds-dialog', contained ? 'ds-dialog--contained' : ''].filter(Boolean).join(' ')}>
      <button type="button" className="ds-dialog__scrim" aria-label="Close dialog" onClick={onClose} />
      <div
        ref={dialogRef}
        className={[
          'ds-dialog__panel',
          wide ? 'ds-dialog__panel--wide' : '',
          size === 'confirm' ? 'ds-dialog__panel--confirm' : '',
          size === 'lead' ? 'ds-dialog__panel--lead' : '',
          align === 'center' ? 'ds-dialog__panel--center' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="ds-dialog__header">
          {eyebrow ? <p className="ds-dialog__eyebrow">{eyebrow}</p> : <span />}
          <EcotoneIconButton ref={closeRef} surface="light" aria-label="Close" onClick={onClose} />
        </div>
        {lead ? <div className="ds-dialog__lead">{lead}</div> : null}
        <h2 id={titleId} className="ds-dialog__title">
          {title}
        </h2>
        <div className="ds-dialog__body">{children}</div>
        {footer ? <div className="ds-dialog__footer">{footer}</div> : null}
      </div>
    </div>
  )
}
