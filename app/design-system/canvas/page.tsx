import { DesignSystemPreview } from '../DesignSystemPreview'

export default async function DesignSystemCanvasPage({
  searchParams,
}: {
  searchParams: Promise<{ viewport?: string }>
}) {
  const { viewport } = await searchParams
  return <DesignSystemPreview viewport={viewport === 'mobile' ? 'mobile' : 'desktop'} />
}
