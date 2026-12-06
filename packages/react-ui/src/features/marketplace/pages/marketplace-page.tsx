import { useState, useCallback, useEffect } from 'react'
import { X } from 'lucide-react'

import { PageShell } from '@/components/ui/page-shell'

import type {
  ListingType,
  TabOption,
  SortOption,
  MarketplaceListing,
  MarketplaceReview,
  PublishFormData,
} from '../types'
import { ListingDetail } from '../components/listing-detail'
import { ListingGrid } from '../components/listing-grid'
import { MarketplaceHeader } from '../components/marketplace-header'
import { PublishForm } from '../components/publish-form'
import { useMarketplace } from '../hooks/use-marketplace'

const REVIEWS_BASE = '/api/v1/marketplace/reviews'

export function MarketplacePage() {
  const [activeTab, setActiveTab] = useState<TabOption>('all')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedListingId, setSelectedListingId] = useState<string | null>(
    null,
  )
  const [selectedListing, setSelectedListing] =
    useState<MarketplaceListing | null>(null)
  const [reviews, setReviews] = useState<MarketplaceReview[]>([])
  const [showPublish, setShowPublish] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)

  const resolvedType: ListingType =
    activeTab === 'all' ? 'agent' : activeTab

  const {
    listings,
    loading,
    hasMore,
    search,
    loadMore,
    install,
    submitReview,
    publish,
  } = useMarketplace(resolvedType)

  const handleTabChange = useCallback(
    (tab: TabOption) => {
      setActiveTab(tab)
      setSelectedListingId(null)
      setSelectedListing(null)
      setReviews([])
    },
    [],
  )

  const handleSortChange = useCallback((sort: SortOption) => {
    setSortBy(sort)
  }, [])

  const handleSearchChange = useCallback(
    (q: string) => {
      setSearchQuery(q)
      search(q)
    },
    [search],
  )

  const handleClickListing = useCallback(
    async (id: string) => {
      setSelectedListingId(id)
      setDetailLoading(true)

      try {
        const [listingRes, reviewsRes] = await Promise.all([
          fetch(
            `/api/v1/marketplace/listing?type=${resolvedType}&id=${id}`,
          ),
          fetch(`${REVIEWS_BASE}?listingType=${resolvedType}&listingId=${id}`),
        ])

        if (listingRes.ok) {
          const listing = await listingRes.json()
          setSelectedListing(listing)
        }

        if (reviewsRes.ok) {
          const data = await reviewsRes.json()
          setReviews(Array.isArray(data) ? data : [])
        }
      } catch {
        // handle error silently
      } finally {
        setDetailLoading(false)
      }
    },
    [resolvedType],
  )

  const handleInstall = useCallback(
    async (id: string) => {
      await install(id)
    },
    [install],
  )

  const handleSubmitReview = useCallback(
    async (rating: number, content: string) => {
      if (!selectedListingId) return
      await submitReview(selectedListingId, rating, content)

      const res = await fetch(
        `${REVIEWS_BASE}?listingType=${resolvedType}&listingId=${selectedListingId}`,
      )
      if (res.ok) {
        const data = await res.json()
        setReviews(Array.isArray(data) ? data : [])
      }
    },
    [selectedListingId, submitReview, resolvedType],
  )

  const handlePublish = useCallback(
    async (data: PublishFormData) => {
      await publish(data)
      setShowPublish(false)
    },
    [publish],
  )

  useEffect(() => {
    if (selectedListingId) {
      handleClickListing(selectedListingId)
    }
  }, [resolvedType])

  if (selectedListing) {
    return (
      <PageShell title="Listing Details">
        <ListingDetail
          listing={selectedListing}
          reviews={reviews}
          onInstall={handleInstall}
          onSubmitReview={handleSubmitReview}
          onBack={() => {
            setSelectedListingId(null)
            setSelectedListing(null)
            setReviews([])
          }}
        />
      </PageShell>
    )
  }

  return (
    <PageShell title="Marketplace" description="Discover agents, workflows, and prompts">
      <MarketplaceHeader
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        sortBy={sortBy}
        onSortChange={handleSortChange}
        totalResults={listings.length}
        onPublish={() => setShowPublish(true)}
      />

      {showPublish && (
        <div className="rounded-xl border bg-card p-6 relative">
          <button
            onClick={() => setShowPublish(false)}
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={18} />
          </button>
          <h2 className="text-lg font-semibold mb-4">Publish New Listing</h2>
          <PublishForm
            onSubmit={handlePublish}
            onCancel={() => setShowPublish(false)}
            listingType={resolvedType}
          />
        </div>
      )}

      <ListingGrid
        listings={listings}
        loading={loading || detailLoading}
        hasMore={hasMore}
        onLoadMore={loadMore}
        onInstall={handleInstall}
        onClick={handleClickListing}
      />
    </PageShell>
  )
}
