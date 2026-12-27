import { IconStar } from '@/components/ds/icons'

import './ds.css'

export function EcotoneRating({
  value = 5,
  surface = 'light',
}: {
  value?: number
  surface?: 'light' | 'dark'
}) {
  const filled = Math.max(0, Math.min(5, Math.round(value)))
  return (
    <span className="ds-rating" role="img" aria-label={`Rated ${filled} out of 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <IconStar key={index} surface={surface} />
      ))}
    </span>
  )
}
