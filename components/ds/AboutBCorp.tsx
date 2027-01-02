import { aboutStatic } from '@/data/aboutStatic'
import { IconExternalDark } from '@/components/ds/icons'

import './ds.css'
import '@/components/ui/ecotone-icon-button.css'

export function AboutBCorp() {
  const { bcorp } = aboutStatic

  return (
    <section className="ds-section ds-about-bcorp">
      <div className="ds-section__inner ds-about-bcorp__layout">
        <div className="ds-about-bcorp__logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ds/brand/b-corp-white.svg" alt={bcorp.logoAlt} width={200} height={293} />
        </div>
        <div className="ds-about-bcorp__copy">
          <p className="ds-eyebrow ds-eyebrow--on-dark">{bcorp.eyebrow}</p>
          <h2>{bcorp.title}</h2>
          {bcorp.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <a
            className="ds-about-bcorp__action"
            href={bcorp.secondaryCtaHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{bcorp.secondaryCtaLabel}</span>
            <span className="ec-icon-btn ec-icon-btn--dark" aria-hidden="true">
              <span className="ec-icon-btn__control">
                <IconExternalDark />
              </span>
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
