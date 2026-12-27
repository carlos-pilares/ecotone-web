'use client'

import { useCallback, useEffect, useState } from 'react'

import { GlobalMenu, type GlobalMenuView } from '@/components/ds/GlobalMenu'
import { DsSiteHeader, type SiteHeaderTone } from '@/components/ds/SiteHeader'

export function SiteChrome({
  tone = 'solid',
  breakpoint = 'auto',
  initialView = 'closed',
  contained = false,
}: {
  tone?: SiteHeaderTone
  breakpoint?: 'auto' | 'desktop' | 'mobile'
  initialView?: GlobalMenuView
  contained?: boolean
}) {
  const [view, setView] = useState<GlobalMenuView>(initialView)
  const [categoryId, setCategoryId] = useState('nature')

  useEffect(() => {
    setView(initialView)
  }, [breakpoint, initialView])

  const close = useCallback(() => setView('closed'), [])
  const isMobile = breakpoint === 'mobile'
  const menuOpen = view !== 'closed'

  return (
    <div
      className={['ds-chrome', contained ? 'ds-chrome--contained' : '', menuOpen ? 'ds-chrome--menu-open' : '']
        .filter(Boolean)
        .join(' ')}
      data-breakpoint={breakpoint}
    >
      <DsSiteHeader
        tone={tone}
        menuOpen={menuOpen}
        onMenuToggle={() => (view === 'closed' ? setView(isMobile ? 'mobile-main' : 'desktop') : close())}
        onExperiencesOpen={() =>
          setView((current) => (current === 'desktop' ? 'closed' : isMobile ? 'mobile-experiences' : 'desktop'))
        }
        onLodgesOpen={() =>
          setView((current) =>
            current === 'desktop-lodges' ? 'closed' : isMobile ? 'mobile-lodges' : 'desktop-lodges',
          )
        }
      />
      <GlobalMenu
        view={view}
        categoryId={categoryId}
        onClose={close}
        onViewChange={setView}
        onCategoryChange={setCategoryId}
        lockScroll={!contained}
      />
    </div>
  )
}
