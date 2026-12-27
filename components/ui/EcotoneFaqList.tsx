import './ecotone-faq.css'

export type EcotoneFaqItem = {
  id?: string
  question: string
  answer: string
}

export type EcotoneFaqListProps = {
  items: EcotoneFaqItem[]
  className?: string
  defaultOpenIndex?: number
}

function FaqChevron() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9.5 6L15.5 12L9.5 18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function EcotoneFaqList({ items, className, defaultOpenIndex }: EcotoneFaqListProps) {
  return (
    <div className={['ec-faq-list', className].filter(Boolean).join(' ')}>
      {items.map((item, index) => {
        const id = item.id?.trim() || `faq-${index}`
        return (
          <div className="ec-faq-item" key={id}>
            <details className="ec-faq-row" id={id} open={defaultOpenIndex === index ? true : undefined}>
              <summary className="ec-faq-row__summary">
                <span className="ec-faq-row__question">{item.question}</span>
                <span className="ec-faq-row__icon">
                  <FaqChevron />
                </span>
              </summary>
              <p className="ec-faq-row__answer">{item.answer}</p>
            </details>
            <div className="ec-faq-row__divider" />
          </div>
        )
      })}
    </div>
  )
}
