import type { ReactNode } from 'react'

export type ExperienceTransportMode = 'walk' | 'boat' | 'van' | '4x4' | 'vehicle'

function MetaIcon({ children }: { children: ReactNode }) {
  return (
    <svg className="xed-meta-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {children}
    </svg>
  )
}

export function ClockIcon() {
  return (
    <MetaIcon>
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 8v4.5l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </MetaIcon>
  )
}

export function HourglassIcon() {
  return (
    <MetaIcon>
      <path
        d="M8 4h8M8 20h8M9.5 4c0 2.5 1.5 4 2.5 5.5S14.5 12.5 14.5 15M14.5 20c0-2.5-1.5-4-2.5-5.5S9.5 7.5 9.5 5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </MetaIcon>
  )
}

export function LocationIcon() {
  return (
    <MetaIcon>
      <path
        d="M12 21s6-5.2 6-10.5a6 6 0 1 0-12 0C6 15.8 12 21 12 21Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="12" cy="10.5" r="2" stroke="currentColor" strokeWidth="1.6" />
    </MetaIcon>
  )
}

export function CalendarIcon() {
  return (
    <MetaIcon>
      <rect x="4" y="5" width="16" height="15" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 3v4M16 3v4M4 10h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </MetaIcon>
  )
}

export function GroupIcon() {
  return (
    <MetaIcon>
      <circle cx="9" cy="9" r="3" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M4 19c0-2.8 2.2-5 5-5M14 19c0-2.2 1.6-4 3.5-4.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </MetaIcon>
  )
}

export function WalkIcon() {
  return (
    <MetaIcon>
      <circle cx="13" cy="5" r="2" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M10 21v-5l2.5-3L13 8l3 2 1.5 4M8 13l2 3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </MetaIcon>
  )
}

export function BoatIcon() {
  return (
    <MetaIcon>
      <path
        d="M4 16c2.5-1.5 5-2 8-2s5.5.5 8 2M6 16l-1 3h14l-1-3M8 12h8l-1.5-4H9.5L8 12Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </MetaIcon>
  )
}

export function VanIcon() {
  return (
    <MetaIcon>
      <path
        d="M3 14h18v4H3v-4ZM5 14V9h9v5M14 9l3 5M7 18.5a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5ZM17 18.5a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </MetaIcon>
  )
}

export function SuvIcon() {
  return (
    <MetaIcon>
      <path
        d="M4 15h16l-1.5-5.5H5.5L4 15ZM6.5 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17.5 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M8 11h8M10 8.5V11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </MetaIcon>
  )
}

export function VehicleIcon() {
  return (
    <MetaIcon>
      <path
        d="M5 16h14l-1.5-5.5H6.5L5 16Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="17.5" r="1.25" fill="currentColor" />
      <circle cx="16" cy="17.5" r="1.25" fill="currentColor" />
    </MetaIcon>
  )
}

export function resolveTransportMode(mode: string): ExperienceTransportMode {
  const m = mode.toLowerCase()
  if (/(foot|walk|trek|hike|on foot)/.test(m)) return 'walk'
  if (/(boat|canoe|motorised|motorized|raft)/.test(m)) return 'boat'
  if (/(4x4|4wd|suv|off-road|offroad)/.test(m)) return '4x4'
  if (/(van|minibus|bus)/.test(m)) return 'van'
  return 'vehicle'
}

export function TransportModeIcon({ mode }: { mode: string }) {
  switch (resolveTransportMode(mode)) {
    case 'walk':
      return <WalkIcon />
    case 'boat':
      return <BoatIcon />
    case 'van':
      return <VanIcon />
    case '4x4':
      return <SuvIcon />
    default:
      return <VehicleIcon />
  }
}
