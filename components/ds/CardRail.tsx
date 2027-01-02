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
  footerStart,
}: {
  children: ReactNode
  label: string
  bleed?: boolean
  gap?: 'cards' | 'reviews' | 'technology' | 'publication'
  tone?: CardRailTone
  footerStart?: ReactNode
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const targetRef = useRef<number | null>(null)
  const settleRef = useRef<number | undefined>(undefined)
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
    const node = scrollerRef.current
    if (!node) return
    const release = () => {
      targetRef.current = null
      window.clearTimeout(settleRef.current)
    }
    node.addEventListener('pointerdown', release, { passive: true })
    node.addEventListener('wheel', release, { passive: true })
    node.addEventListener('keydown', release)
    return () => {
      release()
      node.removeEventListener('pointerdown', release)
      node.removeEventListener('wheel', release)
      node.removeEventListener('keydown', release)
    }
  }, [])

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
    const styles = getComputedStyle(node)
    const inset = Number.parseFloat(styles.paddingLeft) || 0
    const origin = node.getBoundingClientRect().left + node.clientLeft
    const max = Math.max(0, node.scrollWidth - node.clientWidth)

    const stops: number[] = []
    for (const child of Array.from(node.children)) {
      const offset = child.getBoundingClientRect().left - origin + node.scrollLeft - inset
      const stop = Math.min(max, Math.max(0, offset))
      if (!stops.length || stop - stops[stops.length - 1] > 1) stops.push(stop)
    }
    if (!stops.length) return

    const current = targetRef.current ?? node.scrollLeft
    const next =
      direction === 1
        ? (stops.find((stop) => stop > current + 1) ?? max)
        : (stops.filter((stop) => stop < current - 1).pop() ?? 0)

    targetRef.current = next
    window.clearTimeout(settleRef.current)
    settleRef.current = window.setTimeout(() => {
      targetRef.current = null
    }, 800)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    node.scrollTo({ left: next, behavior: reducedMotion ? 'auto' : 'smooth' })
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
      {footerStart || canPrev || canNext ? (
        <div className={footerStart ? 'ds-rail__controls ds-rail__controls--split' : 'ds-rail__controls'}>
          {footerStart ? <div className="ds-rail__footer-start">{footerStart}</div> : null}
          {canPrev || canNext ? (
            <div className="ds-rail__nav">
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
      ) : null}
    </div>
  )
}
