import { StarRating } from './star-rating'
import type { MarketplaceReview } from '../types'

interface ReviewCardProps {
  review: MarketplaceReview
}

const AVATAR_COLORS = [
  'bg-violet-500',
  'bg-pink-500',
  'bg-blue-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-cyan-500',
]

function getAvatarColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function formatReviewDate(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  if (days < 365) return `${Math.floor(days / 30)}mo ago`
  return date.toLocaleDateString()
}

export function ReviewCard({ review }: ReviewCardProps) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-start gap-3">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${getAvatarColor(review.userName)}`}
        >
          {getInitials(review.userName)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium">{review.userName}</span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {formatReviewDate(review.createdAt)}
            </span>
          </div>
          <StarRating rating={review.rating} size="sm" className="mt-1" />
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            {review.content}
          </p>
        </div>
      </div>
    </div>
  )
}
