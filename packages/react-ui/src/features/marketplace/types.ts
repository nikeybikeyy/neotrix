export type ListingType = 'agent' | 'workflow' | 'prompt'

export interface MarketplaceListing {
  id: string
  listingType: ListingType
  name: string
  description: string
  shortDescription: string | null
  category: string
  tags: string[]
  authorId: string
  authorName: string
  version: number
  versions: MarketplaceVersion[]
  rating: { avg: number; count: number }
  ratingCount: number
  reviewCount: number
  installCount: number
  featured: boolean
  pricingTier: 'free' | 'paid'
  config: Record<string, unknown>
  publishedAt: string
  updatedAt: string
  createdAt: string
}

export interface MarketplaceVersion {
  version: number
  content: Record<string, unknown>
  createdAt: string
  changelog?: string
}

export interface MarketplaceReview {
  id: string
  listingId: string
  listingType: ListingType
  userId: string
  userName: string
  rating: number
  content: string
  createdAt: string
}

export interface ListingCardData {
  id: string
  listingType: ListingType
  name: string
  shortDescription: string | null
  authorId: string
  authorName: string
  version: number
  rating: { avg: number; count: number }
  installCount: number
  featured: boolean
  pricingTier: 'free' | 'paid'
  tags: string[]
}

export type SortOption = 'newest' | 'rating' | 'installs'

export type TabOption = 'all' | ListingType

export interface SearchResponse {
  data: MarketplaceListing[]
  total: number
  page: number
  limit: number
}
