import './ecotone-forms.css'

type EcotoneExperienceContextProps = {
  title: string
  meta: string
  className?: string
}

export function EcotoneExperienceContext({ title, meta, className }: EcotoneExperienceContextProps) {
  return (
    <div className={['ec-experience-context', className].filter(Boolean).join(' ')}>
      <p className="ec-experience-context__title">{title}</p>
      <p className="ec-experience-context__meta">{meta}</p>
    </div>
  )
}
