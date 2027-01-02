import './ds.css'

export type ResearchEvidenceKind = 'metric' | 'research'
export type ResearchEvidenceSize = 'wide' | 'standard' | 'mobile-wide' | 'mobile-compact'

export function ResearchEvidenceCard({
  kind = 'metric',
  size = 'wide',
  value = '9,618 ha',
  title = 'Protected landscape',
  body = 'Conservation and research within Soqtapata Reserve.',
  iconSrc = '/ds/icons/camera.svg',
}: {
  kind?: ResearchEvidenceKind
  size?: ResearchEvidenceSize
  value?: string
  title?: string
  body?: string
  iconSrc?: string
}) {
  return (
    <article className={`ds-evidence ds-evidence--${kind} ds-evidence--${size}`}>
      {kind === 'research' ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="ds-evidence__icon" src={iconSrc} alt="" width={36} height={36} />
      ) : null}
      {kind === 'metric' ? <p className="ds-evidence__value">{value}</p> : null}
      <p className="ds-evidence__title">{title}</p>
      {body ? <p className="ds-evidence__body">{body}</p> : null}
    </article>
  )
}
