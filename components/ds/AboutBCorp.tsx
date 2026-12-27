import { aboutStatic } from '@/data/aboutStatic'
import { IconChevronRightDark } from '@/components/ds/icons'

import './ds.css'

export function AboutBCorp() {
  const { bcorp } = aboutStatic

  return (
    <section className="ds-section ds-about-bcorp">
      <div className="ds-about-bcorp__logo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ds/brand/b-corp-white.svg" alt={bcorp.logoAlt} width={200} height={293} />
      </div>
      <div className="ds-about-bcorp__copy">
        <p className="ds-about-bcorp__eyebrow">{bcorp.eyebrow}</p>
        <h2>{bcorp.title}</h2>
        {bcorp.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <a className="ds-about-bcorp__action" href={bcorp.secondaryCtaHref}>
          <span>{bcorp.secondaryCtaLabel}</span>
          <span className="ds-about-bcorp__icon" aria-hidden="true">
            <IconChevronRightDark />
          </span>
        </a>
      </div>
    </section>
  )
}
