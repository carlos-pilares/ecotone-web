/**
 * Layout-accurate CSS `sizes` for Experience Detail media slots.
 * Shell max 1720px → half ≈ 860px; content column pads ≈ 56px/side → media ≈ 750–800px.
 *
 * Avoid `min(A, B)` inside sizes — the comma conflicts with source-size-list separators
 * in some parsers; use media-conditioned lengths instead.
 */

/**
 * Top page hero photograph (grid column 4 on desktop).
 * Desktop ≈ remainder after text rail (~520px + gutters) ≈ calc(50vw − 16px);
 * ≤1024px stacks to near-full viewport width.
 */
export const DETAIL_SIZES_HERO =
  '(max-width: 1024px) 100vw, calc(50vw - 16px)'

/** Overview / Day sticky left panel (detailPanel role default matches this). */
export const DETAIL_SIZES_PANEL =
  '(max-width: 900px) 100vw, (max-width: 1720px) 50vw, 860px'

/**
 * Full-width content-column media: single, carousel frame, grid-1, grid-3 dominant.
 * Mobile stacked/full; desktop ≈ half shell minus content padding (~750–800px).
 */
export const DETAIL_SIZES_MEDIA_FULL =
  '(max-width: 900px) calc(100vw - 48px), (max-width: 1720px) 48vw, 800px'

/**
 * Half-width content media: grid-2 equal cells, grid-3 supporting pair.
 * Mobile stacks to full column width (same as MEDIA_FULL).
 */
export const DETAIL_SIZES_MEDIA_HALF =
  '(max-width: 900px) calc(100vw - 48px), (max-width: 1720px) 24vw, 400px'
