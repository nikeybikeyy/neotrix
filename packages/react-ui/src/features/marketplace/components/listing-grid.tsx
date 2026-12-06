import { PackageOpen } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { NtEmptyState } from '@/components/ui/NtEmptyState'

import type { ListingCardData } from '../types'
import { ListingCard } from './listing-card'

interface ListingGridProps {
  listings: ListingCardData[]
  loading: boolean
  hasMore: boolean
  onLoadMore: () => void
  onInstall: (id: string) => void
  onClick: (id: string) => void
  loadingSkeletonCount?: number
}

function SkeletonCard() {
  return (
    <div className="rounded-xl border bg-card p-5 animate-pulse">
      <div className="h-4 w-16 rounded bg-muted" />
      <div className="mt-3 h-5 w-3/4 rounded bg-muted" />
      <div className="mt-2 h-4 w-full rounded bg-muted" />
      <div className="mt-1 h-4 w-2/3 rounded bg-muted" />
      <div className="mt-4 flex gap-3">
        <div className="h-3 w-20 rounded bg-muted" />
        <div className="h-3 w-16 rounded bg-muted" />
        <div className="h-3 w-14 rounded bg-muted" />
      </div>
      <div className="mt-3 flex gap-1.5">
        <div className="h-4 w-12 rounded-full bg-muted" />
        <div className="h-4 w-14 rounded-full bg-muted" />
        <div className="h-4 w-10 rounded-full bg-muted" />
      </div>
      <div className="mt-4 h-9 w-full rounded-lg bg-muted" />
    </div>
  )
}

export function ListingGrid({
  listings,
  loading,
  hasMore,
  onLoadMore,
  onInstall,
  onClick,
  loadingSkeletonCount = 6,
}: ListingGridProps) {
  if (loading && listings.length === 0) {
    return (
      <div className="responsive-grid">
        {Array.from({ length: loadingSkeletonCount }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (!loading && listings.length === 0) {
    return (
      <NtEmptyState
        icon={<PackageOpen size={24} />}
        title="No listings found"
        description="Try adjusting your search or filter criteria."
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="responsive-grid">
        {listings.map((listing) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            onInstall={onInstall}
            onClick={onClick}
          />
        ))}
        {loading &&
          Array.from({ length: loadingSkeletonCount }).map((_, i) => (
            <SkeletonCard key={`skeleton-${i}`} />
          ))}
      </div>

      {hasMore && !loading && (
        <div className="flex justify-center pt-2">
          <Button variant="outline" size="sm" onClick={onLoadMore}>
            Load More
          </Button>
        </div>
      )}
    </div>
  )
}
