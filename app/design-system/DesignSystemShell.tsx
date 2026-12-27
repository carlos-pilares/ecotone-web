'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

const FRAME = {
  desktop: 1440,
  mobile: 390,
} as const

export function DesignSystemShell() {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop')
  const stageRef = useRef<HTMLDivElement>(null)
  const [availableWidth, setAvailableWidth] = useState<number>(FRAME.desktop)
  const [availableHeight, setAvailableHeight] = useState<number>(800)

  useEffect(() => {
    const node = stageRef.current
    if (!node) return
    const update = () => {
      setAvailableWidth(node.clientWidth)
      setAvailableHeight(node.clientHeight)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const frameWidth = FRAME[viewport]
  const scale = Math.min(1, availableWidth / frameWidth)
  const frameHeight = Math.max(480, Math.round(availableHeight / scale))
  const src = useMemo(() => `/design-system/canvas?viewport=${viewport}`, [viewport])

  return (
    <div className="ds-preview">
      <div className="ds-preview__toolbar">
        <div>
          <h1>Ecotone Design System preview</h1>
          <p>Isolated {frameWidth}px viewport. Homepage composition is intentionally not assembled.</p>
        </div>
        <div className="ds-preview__switch">
          <button type="button" aria-pressed={viewport === 'desktop'} onClick={() => setViewport('desktop')}>
            Desktop
          </button>
          <button type="button" aria-pressed={viewport === 'mobile'} onClick={() => setViewport('mobile')}>
            Mobile
          </button>
        </div>
      </div>
      <div className="ds-preview__stage-host" ref={stageRef}>
        <div
          className="ds-preview__frame"
          style={{
            width: Math.round(frameWidth * scale),
            height: Math.round(frameHeight * scale),
          }}
        >
          <iframe
            key={viewport}
            className="ds-preview__iframe"
            title={`Design System ${viewport} preview`}
            src={src}
            width={frameWidth}
            height={frameHeight}
            style={{
              width: frameWidth,
              height: frameHeight,
              transform: `scale(${scale})`,
            }}
          />
        </div>
      </div>
    </div>
  )
}
