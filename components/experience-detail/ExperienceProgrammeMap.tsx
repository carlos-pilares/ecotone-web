import type {
  ExperienceDetailMapLocation,
  ExperienceDetailProgrammeMap,
} from './types'
import { ExperienceProgrammeMapBasemap } from './ExperienceProgrammeMapBasemap'

/** Compact A–G legend for the editorial right column. */
export function ExperienceProgrammeMapLegend({
  locations,
}: {
  locations: ExperienceDetailMapLocation[]
}) {
  return (
    <ol className="xed-programme-map-legend" aria-label="Programme locations">
      {locations.map((loc) => (
        <li key={loc.marker} className="xed-programme-map-legend-item">
          <span className="xed-programme-map-marker" aria-hidden="true">
            {loc.marker}
          </span>
          <span className="xed-programme-map-legend-copy">
            <span className="xed-programme-map-legend-name">{loc.name}</span>
            {loc.detail?.trim() ? (
              <span className="xed-programme-map-legend-detail">{loc.detail}</span>
            ) : null}
          </span>
        </li>
      ))}
    </ol>
  )
}

/**
 * Combined map + legend (legacy composition). Prefer placing the basemap in the
 * editorial visual panel and the legend in the right column via Day Section.
 */
export function ExperienceProgrammeMap({ map }: { map: ExperienceDetailProgrammeMap }) {
  const mapTitle = map.mapTitle?.trim() || map.title

  return (
    <div className="xed-programme-map">
      <ExperienceProgrammeMapBasemap locations={map.locations} mapTitle={mapTitle} />
      <ExperienceProgrammeMapLegend locations={map.locations} />
    </div>
  )
}
