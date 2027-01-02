'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { EcotoneTextLinkButton } from '@/components/ds/EcotoneTextLink'
import { SegmentedControl } from '@/components/ds/SegmentedControl'
import { ExperienceCard } from '@/components/experience/ExperienceCard'
import { EcotoneButton } from '@/components/ui/EcotoneButton'
import { EcotoneSelectField } from '@/components/ui/EcotoneSelectField'
import {
  EXPERIENCES_CATEGORY_EVENT,
  scrollToExperiencesCatalogue,
  type ExperiencesCatalogueCard,
  type ExperiencesCategory,
} from '@/lib/v2/experiences'

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All experiences', compactLabel: 'All' },
  { value: 'journeys', label: 'Journeys' },
  { value: 'learning', label: 'Experiential Learning' },
]

function uniqueLabels(values: Array<string | undefined>) {
  return [...new Set(values.filter((value): value is string => Boolean(value)))]
}

function initialVisibleCount() {
  return window.matchMedia('(max-width: 767px)').matches ? 4 : 6
}

export function ExperiencesCatalogue({ cards }: { cards: ExperiencesCatalogueCard[] }) {
  const [category, setCategory] = useState<ExperiencesCategory>('all')
  const [destination, setDestination] = useState('')
  const [duration, setDuration] = useState('')
  const [traveller, setTraveller] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [pageSize, setPageSize] = useState(6)
  const collapseScrollRef = useRef(false)

  useEffect(() => {
    const syncPageSize = () => setPageSize(initialVisibleCount())
    syncPageSize()
    window.addEventListener('resize', syncPageSize)
    return () => window.removeEventListener('resize', syncPageSize)
  }, [])

  useEffect(() => {
    const onCategory = (event: Event) => {
      const next = (event as CustomEvent<ExperiencesCategory>).detail
      if (next !== 'all' && next !== 'journeys' && next !== 'learning') return
      setCategory(next)
      setDestination('')
      setDuration('')
      setTraveller('')
      setExpanded(false)
    }
    window.addEventListener(EXPERIENCES_CATEGORY_EVENT, onCategory)
    return () => window.removeEventListener(EXPERIENCES_CATEGORY_EVENT, onCategory)
  }, [])

  useEffect(() => {
    if (expanded || !collapseScrollRef.current) return
    collapseScrollRef.current = false
    scrollToExperiencesCatalogue()
  }, [expanded])

  const destinations = useMemo(() => uniqueLabels(cards.map((card) => card.destinationLabel)), [cards])
  const durations = useMemo(() => uniqueLabels(cards.map((card) => card.durationLabel)), [cards])

  const filtered = cards.filter((card) => {
    if (category !== 'all' && card.category !== category) return false
    if (destination && card.destinationLabel !== destination) return false
    if (duration && card.durationLabel !== duration) return false
    if (traveller === 'families' && card.travellerType !== 'families') return false
    return true
  })

  const visible = expanded ? filtered : filtered.slice(0, pageSize)
  const canExpand = filtered.length > pageSize
  const countLabel = `${filtered.length} ${filtered.length === 1 ? 'experience' : 'experiences'}`

  const resetVisible = () => setExpanded(false)

  const collapseCatalogue = () => {
    collapseScrollRef.current = true
    setExpanded(false)
  }

  return (
    <section className="ds-experiences-catalogue" aria-label="Experience catalogue">
      <div className="ds-experiences-catalogue__filters">
        <SegmentedControl
          label="Experience category"
          options={CATEGORY_OPTIONS}
          value={category}
          onChange={(next) => {
            setCategory(next as ExperiencesCategory)
            resetVisible()
          }}
        />
        <div className={`ds-experiences-catalogue__refine${filtersOpen ? ' is-open' : ''}`} id="experiences-filters">
          <EcotoneSelectField
            id="experiences-destination"
            label="Destination"
            placeholder="All destinations"
            value={destination}
            onChange={(event) => {
              setDestination(event.target.value)
              resetVisible()
            }}
          >
            {destinations.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </EcotoneSelectField>
          <EcotoneSelectField
            id="experiences-duration"
            label="Duration"
            placeholder="Any duration"
            value={duration}
            onChange={(event) => {
              setDuration(event.target.value)
              resetVisible()
            }}
          >
            {durations.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </EcotoneSelectField>
          <EcotoneSelectField
            id="experiences-traveller"
            label="Traveller type"
            placeholder="All travellers"
            value={traveller}
            onChange={(event) => {
              setTraveller(event.target.value)
              resetVisible()
            }}
          >
            <option value="families">Families</option>
          </EcotoneSelectField>
        </div>
      </div>

      <div className="ds-experiences-catalogue__meta">
        <p>{countLabel}</p>
        <EcotoneTextLinkButton
          className="ds-experiences-catalogue__filters-toggle"
          intent="contextual"
          aria-expanded={filtersOpen}
          aria-controls="experiences-filters"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          Filters
        </EcotoneTextLinkButton>
      </div>

      <div className="ds-experiences-catalogue__grid">
        {visible.map((card) => (
          <ExperienceCard key={card.href} card={card} layout="standard" />
        ))}
      </div>

      <div className="ds-experiences-catalogue__more">
        <p>
          Showing {visible.length} of {filtered.length} {filtered.length === 1 ? 'experience' : 'experiences'}
        </p>
        {canExpand && !expanded ? (
          <EcotoneButton variant="secondary" onClick={() => setExpanded(true)}>
            Show more experiences
          </EcotoneButton>
        ) : null}
        {canExpand && expanded ? (
          <EcotoneButton variant="secondary" onClick={collapseCatalogue}>
            Show fewer experiences
          </EcotoneButton>
        ) : null}
      </div>
    </section>
  )
}
