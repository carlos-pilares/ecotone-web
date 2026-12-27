'use client'

import { useRef, useState } from 'react'

import { EcotoneTextLinkButton } from '@/components/ds/EcotoneTextLink'
import { EcotoneFaqList, type EcotoneFaqItem } from '@/components/ui/EcotoneFaqList'

import './ds.css'

export function AccordionGroup({
  items,
  defaultOpenIndex = 0,
}: {
  items: EcotoneFaqItem[]
  defaultOpenIndex?: number
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)

  const setAll = (open: boolean) => {
    rootRef.current?.querySelectorAll('details').forEach((node) => {
      node.open = open
    })
    setExpanded(open)
  }

  return (
    <div className="ds-accordion-group" ref={rootRef}>
      <div className="ds-accordion-group__action">
        <EcotoneTextLinkButton onClick={() => setAll(!expanded)}>
          {expanded ? 'Collapse all' : 'Expand all'}
        </EcotoneTextLinkButton>
      </div>
      <EcotoneFaqList items={items} defaultOpenIndex={defaultOpenIndex} />
    </div>
  )
}
