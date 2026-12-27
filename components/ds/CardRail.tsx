'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

import {
  IconChevronLeftDark,
  IconChevronLeftWhite,
  IconChevronRightDark,
  IconChevronRightWhite,
} from '@/components/ds/icons'
import { EcotoneIconButton, type EcotoneIconButtonSurface } from '@/components/ui/EcotoneIconButton'

import './ds.css'

export type CardRailTone = 'solid' | 'clear' | 'clear-dark' | 'on-cream'

const TONE_SURFACE: Record<CardRailTone, EcotoneIconButtonSurface> = {
  solid: 'light',
  clear: 'clear',
  'clear-dark': 'clear-dark',
  'on-cream': 'on-cream',
}

export function CardRail({
  children,
  label,
  bleed = false,
  gap = 'cards',
  tone = 'solid',
}: {
  children: ReactNode
  label: string
  bleed?: boolean
  gap?: 'cards' | 'reviews' | 'technology' | 'publication'
  tone?: CardRailTone
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)
  const useDarkIcons = tone === 'clear' || tone === 'on-cream'

  const update = () => {
    const node = scrollerRef.current
    if (!node) return
    setCanPrev(node.scrollLeft > 4)
    setCanNext(node.scrollLeft + node.clientWidth < node.scrollWidth - 4)
  }

  useEffect(() => {
    update()
    const node = scrollerRef.current
    if (!node) return
    node.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const observer = new ResizeObserver(update)
    observer.observe(node)
    Array.from(node.children).forEach((child) => observer.observe(child))
    return () => {
      node.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      observer.disconnect()
    }
  }, [children])

  const scrollByCard = (direction: -1 | 1) => {
    const node = scrollerRef.current
    if (!node) return
    const first = node.firstElementChild as HTMLElement | null
    const styles = getComputedStyle(node)
    const gapValue = Number.parseFloat(styles.columnGap || styles.gap) || 0
    const amount = first ? first.getBoundingClientRect().width + gapValue : Math.max(240, Math.round(node.clientWidth * 0.8))
    node.scrollBy({ left: direction * amount, behavior: 'smooth' })
  }

  return (
    <div
      className={[
        'ds-rail',
        bleed ? 'ds-rail--bleed' : '',
        gap === 'reviews' ? 'ds-rail--reviews' : '',
        gap === 'technology' ? 'ds-rail--technology' : '',
        gap === 'publication' ? 'ds-rail--publication' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="ds-rail__scroller" ref={scrollerRef} aria-label={label}>
        {children}
      </div>
      {canPrev || canNext ? (
        <div className="ds-rail__controls">
          <EcotoneIconButton
            surface={TONE_SURFACE[tone]}
            aria-label="Previous"
            disabled={!canPrev}
            onClick={() => scrollByCard(-1)}
            icon={useDarkIcons ? <IconChevronLeftDark /> : <IconChevronLeftWhite />}
          />
          <EcotoneIconButton
            surface={TONE_SURFACE[tone]}
            aria-label="Next"
            disabled={!canNext}
            onClick={() => scrollByCard(1)}
            icon={useDarkIcons ? <IconChevronRightDark /> : <IconChevronRightWhite />}
          />
        </div>
      ) : null}
    </div>
  )
}
