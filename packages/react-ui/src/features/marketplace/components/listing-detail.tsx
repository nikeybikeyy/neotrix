import { useState } from 'react'
import { ArrowLeft, Download, User } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/input'

import type { MarketplaceListing, MarketplaceReview } from '../types'
import { ReviewCard } from './review-card'
import { StarRating } from './star-rating'

interface ListingDetailProps {
  listing: MarketplaceListing
  reviews: MarketplaceReview[]
  onInstall: (id: string) => void
  onSubmitReview: (rating: number, content: string) => void
  onBack: () => void
}

export function ListingDetail({
  listing,
  reviews,
  onInstall,
  onSubmitReview,
  onBack,
}: ListingDetailProps) {
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewContent, setReviewContent] = useState('')
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reviewSort, setReviewSort] = useState<'newest' | 'highest' | 'lowest'>(
    'newest',
  )

  const ratingDistribution = [0, 0, 0, 0, 0]
  reviews.forEach((r) => {
    const idx = Math.min(Math.max(Math.floor(r.rating) - 1, 0), 4)
    ratingDistribution[idx]++
  })
  const maxCount = Math.max(...ratingDistribution, 1)

  const sortedReviews = [...reviews].sort((a, b) => {
    if (reviewSort === 'highest') return b.rating - a.rating
    if (reviewSort === 'lowest') return a.rating - b.rating
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  const handleSubmitReview = () => {
    if (reviewRating === 0 || !reviewContent.trim()) return
    onSubmitReview(reviewRating, reviewContent.trim())
    setReviewRating(0)
    setReviewContent('')
    setShowReviewForm(false)
  }

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft size={16} />
        Back to marketplace
      </button>

      <div className="rounded-xl border bg-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  listing.listingType === 'agent'
                    ? 'violet'
                    : listing.listingType === 'workflow'
                      ? 'blue'
                      : 'orange'
                }
                size="sm"
              >
                {listing.listingType}
              </Badge>
              {listing.pricingTier === 'paid' && (
                <Badge variant="teal" size="sm">
                  Paid
                </Badge>
              )}
              {listing.pricingTier === 'free' && (
                <Badge variant="green" size="sm">
                  Free
                </Badge>
              )}
              {listing.featured && (
                <Badge variant="violet" size="sm">
                  Featured
                </Badge>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-bold">{listing.name}</h1>

            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <User size={14} />
                <span>{listing.authorName}</span>
              </div>
              <StarRating rating={listing.rating.avg} size="sm" />
              <span className="text-xs">
                {listing.rating.count} rating{listing.rating.count !== 1 ? 's' : ''}
              </span>
              <div className="flex items-center gap-1">
                <Download size={14} />
                <span>{listing.installCount} installs</span>
              </div>
              <span className="text-xs text-muted-foreground/60">
                v{listing.version}
              </span>
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            icon={<Download size={16} />}
            onClick={() => onInstall(listing.id)}
          >
            Install
          </Button>
        </div>

        {listing.shortDescription && (
          <p className="mt-4 text-muted-foreground">
            {listing.shortDescription}
          </p>
        )}

        <div className="mt-4 text-sm leading-relaxed whitespace-pre-wrap">
          {listing.description}
        </div>

        {listing.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {listing.tags.map((tag) => (
              <span
                key={tag}
                className="inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {listing.versions.length > 0 && (
        <div className="rounded-xl border bg-card p-6">
          <h2 className="text-lg font-semibold mb-3">Version History</h2>
          <div className="space-y-2">
            {[...listing.versions].reverse().map((v) => (
              <div
                key={v.version}
                className="flex items-center justify-between rounded-lg bg-muted/50 px-4 py-2.5"
              >
                <div>
                  <span className="text-sm font-medium">v{v.version}</span>
                  {v.changelog && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      — {v.changelog}
                    </span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(v.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-card p-6">
        <h2 className="text-lg font-semibold mb-4">
          Ratings & Reviews ({reviews.length})
        </h2>

        <div className="flex flex-col sm:flex-row gap-6 mb-6">
          <div className="flex flex-col items-center gap-1">
            <span className="text-3xl font-bold">
              {listing.rating.avg.toFixed(1)}
            </span>
            <StarRating rating={listing.rating.avg} size="sm" />
            <span className="text-xs text-muted-foreground">
              {listing.rating.count} rating{listing.rating.count !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="flex-1 space-y-1.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = ratingDistribution[star - 1]
              const pct = (count / maxCount) * 100
              return (
                <div
                  key={star}
                  className="flex items-center gap-2 text-xs"
                >
                  <span className="w-8 text-right text-muted-foreground">
                    {star}
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-6 text-muted-foreground">{count}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <select
            value={reviewSort}
            onChange={(e) =>
              setReviewSort(e.target.value as 'newest' | 'highest' | 'lowest')
            }
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-colors"
          >
            <option value="newest">Newest</option>
            <option value="highest">Highest Rated</option>
            <option value="lowest">Lowest Rated</option>
          </select>

          {!showReviewForm && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowReviewForm(true)}
            >
              Write a Review
            </Button>
          )}
        </div>

        {showReviewForm && (
          <div className="mb-6 rounded-lg border bg-muted/30 p-4 space-y-3">
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">
                Your Rating
              </label>
              <StarRating
                rating={reviewRating}
                size="lg"
                interactive
                onChange={setReviewRating}
              />
            </div>
            <Textarea
              placeholder="Share your experience..."
              value={reviewContent}
              onChange={(e) => setReviewContent(e.target.value)}
            />
            <div className="flex items-center gap-2 justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowReviewForm(false)
                  setReviewRating(0)
                  setReviewContent('')
                }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSubmitReview}
                disabled={reviewRating === 0 || !reviewContent.trim()}
              >
                Submit
              </Button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {sortedReviews.length > 0 ? (
            sortedReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))
          ) : (
            <p className="text-center text-sm text-muted-foreground py-8">
              No reviews yet. Be the first!
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
