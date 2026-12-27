import './ds.css'

export function ScrollCue() {
  return (
    <div className="ds-scroll-cue" aria-hidden="true">
      <span className="ds-scroll-cue__track">
        <span className="ds-scroll-cue__segment" />
      </span>
      <span>SCROLL</span>
    </div>
  )
}
