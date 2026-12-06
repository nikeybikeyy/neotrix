import { Download, Star, User } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import type { ListingCardData } from '../types'

const TYPE_VARIANTS: Record<string, 'violet' | 'blue' | 'orange'> = {
  agent: 'violet',
  workflow: 'blue',
  prompt: 'orange',
}

interface ListingCardProps {
  listing: ListingCardData
  onInstall: (id: string) => void
  onClick: (id: string) => void
  className?: string
}

export function ListingCard({
  listing,
  onInstall,
  onClick,
  className,
}: ListingCardProps) {
  const handleInstall = (e: React.MouseEvent) => {
    e.stopPropagation()
    onInstall(listing.id)
  }

  return (
    <div
      className={cn(
        'group relative rounded-xl border bg-card p-5 text-card-foreground shadow-sm transition-all duration-150 cursor-pointer card-hover',
        className,
      )}
      onClick={() => onClick(listing.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onClick(listing.id)
      }}
    >
      {listing.featured && (
        <div className="absolute -top-2 -right-2">
          <Badge variant="violet" size="sm">
            Featured
          </Badge>
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Badge
              variant={TYPE_VARIANTS[listing.listingType] ?? 'gray'}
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
          </div>

          <h3 className="mt-2 text-base font-semibold truncate">
            {listing.name}
          </h3>

          {listing.shortDescription && (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
              {listing.shortDescription}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <User size={12} />
          <span className="truncate max-w-[100px]">{listing.authorName}</span>
        </div>
        <div className="flex items-center gap-1">
          <Star size={12} className="fill-amber-400 text-amber-400" />
          <span>
            {listing.rating.avg.toFixed(1)} ({listing.rating.count})
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Download size={12} />
          <span>{listing.installCount}</span>
        </div>
        <span className="ml-auto text-[10px] text-muted-foreground/60">
          v{listing.version}
        </span>
      </div>

      {listing.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {listing.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="inline-block rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground"
            >
              {tag}
            </span>
          ))}
          {listing.tags.length > 4 && (
            <span className="text-[10px] text-muted-foreground">
              +{listing.tags.length - 4}
            </span>
          )}
        </div>
      )}

      <div className="mt-4">
        <Button
          variant="outline"
          size="sm"
          fullWidth
          onClick={handleInstall}
        >
          Install
        </Button>
      </div>
    </div>
  )
}
