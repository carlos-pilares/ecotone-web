import Link from 'next/link'

import { IconChevronRight } from '@/components/ds/icons'
import type { DsMenuEntry } from '@/lib/ds/navigation'

import './ds.css'

export function MenuEntry({ entry }: { entry: DsMenuEntry }) {
  return (
    <Link href={entry.href} className="ds-menu-entry">
      <span className="ds-menu-entry__thumb">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={entry.imageUrl} alt="" width={112} height={84} />
      </span>
      <span className="ds-menu-entry__copy">
        <span className="ds-menu-entry__context">{entry.context}</span>
        <span className="ds-menu-entry__title">{entry.title}</span>
        <span className="ds-menu-entry__detail">{entry.detail}</span>
      </span>
      <IconChevronRight />
    </Link>
  )
}
