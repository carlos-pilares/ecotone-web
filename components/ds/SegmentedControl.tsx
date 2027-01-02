'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { SegmentOption } from '@/components/ds/SegmentOption'

import './ds.css'

export type SegmentedControlOption = {
  value: string
  label: string
  compactLabel?: string
}

export function SegmentedControl({
  options,
  value,
  onChange,
  label,
}: {
  options: SegmentedControlOption[]
  value: string
  onChange: (value: string) => void
  label: string
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  const [indicator, setIndicator] = useState({ x: 0, width: 0 })

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)')
    const sync = () => setCompact(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return

    const update = () => {
      const selected = root.querySelector<HTMLElement>('[aria-pressed="true"]')
      if (!selected) return
      setIndicator({ x: selected.offsetLeft, width: selected.offsetWidth })
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(root)
    root.querySelectorAll('button').forEach((button) => observer.observe(button))
    return () => observer.disconnect()
  }, [compact, options, value])

  return (
    <div className="ds-segmented" ref={rootRef} role="group" aria-label={label}>
      <span
        className="ds-segmented__indicator"
        aria-hidden="true"
        style={{ width: indicator.width, transform: `translateX(${indicator.x}px)` }}
      />
      {options.map((option) => {
        const selected = option.value === value
        const optionLabel = compact && option.compactLabel ? option.compactLabel : option.label
        return (
          <SegmentOption
            key={option.value}
            label={optionLabel}
            selected={selected}
            onClick={() => onChange(option.value)}
          />
        )
      })}
    </div>
  )
}
