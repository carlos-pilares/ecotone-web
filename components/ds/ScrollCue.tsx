import './ds.css'

export function ScrollCue({
  tone = 'light',
  motion = 'start',
  placement = 'inline',
}: {
  tone?: 'light' | 'dark'
  motion?: 'start' | 'end' | 'reduced'
  placement?: 'inline' | 'overlay'
}) {
  return (
    <div
      className={[
        'ds-scroll-cue',
        `ds-scroll-cue--${tone}`,
        motion !== 'start' ? `ds-scroll-cue--${motion}` : '',
        placement === 'overlay' ? 'ds-scroll-cue--overlay' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-hidden="true"
    >
      <span className="ds-scroll-cue__track">
        <span className="ds-scroll-cue__segment" />
      </span>
      <span>SCROLL</span>
    </div>
  )
}
