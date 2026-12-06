import { useState, useCallback, useEffect, useRef } from 'react'

import type {
  ListingType,
  ListingCardData,
  MarketplaceListing,
  MarketplaceReview,
  SortOption,
  PublishFormData,
} from '../types'

const BASE_URL = '/api/v1/marketplace'

interface UseMarketplaceReturn {
  listings: ListingCardData[]
  featured: MarketplaceListing[]
  categories: string[]
  loading: boolean
  error: string | null
  page: number
  hasMore: boolean
  search: (query: string) => void
  loadMore: () => void
  install: (id: string) => Promise<void>
  submitReview: (
    id: string,
    rating: number,
    content: string,
  ) => Promise<void>
  publish: (data: PublishFormData) => Promise<void>
  refresh: () => void
}

export function useMarketplace(type: ListingType): UseMarketplaceReturn {
  const [listings, setListings] = useState<ListingCardData[]>([])
  const [featured, setFeatured] = useState<MarketplaceListing[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortOption>('newest')
  const [category, setCategory] = useState<string | undefined>()

  const isMounted = useRef(true)

  const fetchListings = useCallback(
    async (pageNum: number, append: boolean) => {
      setLoading(true)
      setError(null)

      try {
        const params = new URLSearchParams({
          type,
          page: String(pageNum),
          limit: '20',
          sort,
        })
        if (query) params.set('query', query)
        if (category) params.set('category', category)

        const res = await fetch(`${BASE_URL}/search?${params}`)
        if (!res.ok) throw new Error('Failed to fetch listings')

        const data = await res.json()

        if (!isMounted.current) return

        const cardData: ListingCardData[] = data.data.map(
          (item: MarketplaceListing) => ({
            id: item.id,
            listingType: item.listingType,
            name: item.name,
            shortDescription: item.shortDescription,
            authorId: item.authorId,
            authorName: item.authorName,
            version: item.version,
            rating: item.rating,
            installCount: item.installCount,
            featured: item.featured,
            pricingTier: item.pricingTier,
            tags: item.tags,
          }),
        )

        setListings((prev) => (append ? [...prev, ...cardData] : cardData))
        setTotal(data.total)
        setHasMore(data.page * data.limit < data.total)
      } catch (err) {
        if (isMounted.current) {
          setError(
            err instanceof Error ? err.message : 'An unknown error occurred',
          )
        }
      } finally {
        if (isMounted.current) setLoading(false)
      }
    },
    [type, query, sort, category],
  )

  const fetchFeatured = useCallback(async () => {
    try {
      const res = await fetch(`${BASE_URL}/featured?type=${type}`)
      if (res.ok) {
        const data = await res.json()
        if (isMounted.current) setFeatured(data)
      }
    } catch {
      // non-critical
    }
  }, [type])

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch(`${BASE_URL}/categories?type=${type}`)
      if (res.ok) {
        const data = await res.json()
        if (isMounted.current) setCategories(data)
      }
    } catch {
      // non-critical
    }
  }, [type])

  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
    }
  }, [])

  useEffect(() => {
    setPage(1)
    fetchListings(1, false)
    fetchFeatured()
    fetchCategories()
  }, [fetchListings, fetchFeatured, fetchCategories])

  const search = useCallback((newQuery: string) => {
    setQuery(newQuery)
  }, [])

  const loadMore = useCallback(() => {
    const nextPage = page + 1
    setPage(nextPage)
    fetchListings(nextPage, true)
  }, [page, fetchListings])

  const install = useCallback(async (id: string) => {
    try {
      const res = await fetch(`${BASE_URL}/install`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingType: type, listingId: id }),
      })
      if (!res.ok) throw new Error('Failed to install')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to install listing',
      )
    }
  }, [type])

  const submitReview = useCallback(
    async (id: string, rating: number, content: string) => {
      try {
        const res = await fetch(`${BASE_URL}/reviews`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ listingType: type, listingId: id, rating, content }),
        })
        if (!res.ok) throw new Error('Failed to submit review')
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to submit review',
        )
      }
    },
    [type],
  )

  const publish = useCallback(
    async (data: PublishFormData) => {
      try {
        const res = await fetch(`${BASE_URL}/publish`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ listingType: type, ...data }),
        })
        if (!res.ok) throw new Error('Failed to publish')
        await fetchListings(1, false)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to publish listing',
        )
      }
    },
    [type, fetchListings],
  )

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const refresh = useCallback(() => {
    setPage(1)
    fetchListings(1, false)
    fetchFeatured()
    fetchCategories()
  }, [fetchListings, fetchFeatured, fetchCategories])

  return {
    listings,
    featured,
    categories,
    loading,
    error,
    page,
    hasMore,
    search,
    loadMore,
    install,
    submitReview,
    publish,
    refresh,
  }
}
