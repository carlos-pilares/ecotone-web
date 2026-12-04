'use client'

import { createContext, useContext } from 'react'

const AssetReviewContext = createContext(false)

export function AssetReviewProvider({
  enabled,
  children,
}: {
  enabled: boolean
  children: React.ReactNode
}) {
  return (
    <AssetReviewContext.Provider value={enabled}>{children}</AssetReviewContext.Provider>
  )
}

export function useAssetReview(): boolean {
  return useContext(AssetReviewContext)
}
