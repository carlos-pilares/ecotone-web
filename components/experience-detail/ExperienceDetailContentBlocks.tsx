import type { ReactNode } from 'react'
import type {
  ExperienceDetailContentBlock,
  ExperienceDetailPortableTextBlock,
} from './types'
import { ExperienceCallout } from './ExperienceCallout'
import { ExperienceMedia } from './ExperienceMedia'

type MarkDef = { _key?: string; _type?: string; href?: string | null }
type SpanChild = { _type?: string; text?: string; marks?: string[] }

function renderMarks(text: string, marks: string[] | undefined, markDefs: MarkDef[] | undefined): ReactNode {
  let out: ReactNode = text
  const defs = markDefs ?? []
  for (const m of marks ?? []) {
    if (m === 'strong') out = <strong>{out}</strong>
    else if (m === 'em') out = <em>{out}</em>
    else {
      const def = defs.find((d) => d._key === m)
      if (def?._type === 'link' && def.href) {
        const ext = /^https?:\/\//i.test(def.href)
        out = (
          <a href={def.href} {...(ext ? { rel: 'noopener noreferrer', target: '_blank' } : {})}>
            {out}
          </a>
        )
      }
    }
  }
  return out
}

function blockChildren(block: ExperienceDetailPortableTextBlock): ReactNode {
  const markDefs = block.markDefs as MarkDef[] | undefined
  return (block.children ?? []).map((ch: SpanChild, i) => {
    if (ch._type && ch._type !== 'span') return null
    return (
      <span key={`${block._key ?? 'b'}-${i}`}>
        {renderMarks(ch.text ?? '', ch.marks, markDefs)}
      </span>
    )
  })
}

/** Controlled Portable Text for itinerary text blocks — paragraphs + bullets only. */
export function ExperienceDetailPortableText({
  value,
}: {
  value: ExperienceDetailPortableTextBlock[] | null | undefined
}) {
  if (!value?.length) return null
  const nodes: ReactNode[] = []
  let listBuf: ExperienceDetailPortableTextBlock[] = []

  const flushList = () => {
    if (!listBuf.length) return
    nodes.push(
      <ul key={`list-${nodes.length}`} className="xed-activity-list">
        {listBuf.map((b) => (
          <li key={b._key ?? `li-${nodes.length}`} className="xed-activity-list-item">
            {blockChildren(b)}
          </li>
        ))}
      </ul>,
    )
    listBuf = []
  }

  for (const block of value) {
    if (block._type !== 'block') continue
    if (block.listItem === 'bullet') {
      listBuf.push(block)
      continue
    }
    flushList()
    nodes.push(
      <p key={block._key ?? `p-${nodes.length}`} className="xed-activity-body">
        {blockChildren(block)}
      </p>,
    )
  }
  flushList()
  return <>{nodes}</>
}

/** Renders ordered Text / Media / Callout blocks; vertical rhythm owned by the wrapper. */
export function ExperienceDetailContentBlocks({
  blocks,
}: {
  blocks: ExperienceDetailContentBlock[]
}) {
  return (
    <div className="xed-content-blocks">
      {blocks.map((block) => {
        if (block._type === 'text') {
          return (
            <div key={block._key} className="xed-content-block xed-content-block--text">
              <ExperienceDetailPortableText value={block.body} />
            </div>
          )
        }
        if (block._type === 'media') {
          return <ExperienceMedia key={block._key} media={block.media} />
        }
        if (block._type === 'callout') {
          return <ExperienceCallout key={block._key} callout={block.callout} />
        }
        return null
      })}
    </div>
  )
}
