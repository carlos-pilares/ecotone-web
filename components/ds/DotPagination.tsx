'use client'

import './ds.css'

export function DotPagination({
  count,
  active,
  onChange,
  surface = 'light',
}: {
  count: number
  active: number
  onChange: (index: number) => void
  surface?: 'light' | 'dark'
}) {
  return (
    <div className={`ds-dots ds-dots--${surface}`} role="tablist" aria-label="Featured testimonials">
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          role="tab"
          aria-selected={index === active}
          aria-label={`Go to testimonial ${index + 1}`}
          className={index === active ? 'ds-dots__item ds-dots__item--active' : 'ds-dots__item'}
          onClick={() => onChange(index)}
        />
      ))}
    </div>
  )
}
