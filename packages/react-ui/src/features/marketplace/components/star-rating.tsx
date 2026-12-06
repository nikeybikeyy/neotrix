import { useState } from 'react'
import { Star, StarHalf } from 'lucide-react'
import { cn } from '@/lib/utils'

const SIZE_MAP = {
  sm: { star: 12, container: 'gap-0.5' },
  md: { star: 16, container: 'gap-0.5' },
  lg: { star: 20, container: 'gap-1' },
  xl: { star: 24, container: 'gap-1' },
}

interface StarRatingProps {
  rating: number
  maxRating?: number
  size?: 'sm' | 'md' | 'lg' | 'xl'
  interactive?: boolean
  onChange?: (rating: number) => void
  className?: string
}

export function StarRating({
  rating,
  maxRating = 5,
  size = 'md',
  interactive = false,
  onChange,
  className,
}: StarRatingProps) {
  const [hovered, setHovered] = useState(0)
  const dim = SIZE_MAP[size]

  const displayRating = interactive && hovered > 0 ? hovered : rating

  const stars = Array.from({ length: maxRating }, (_, i) => {
    const value = i + 1
    const filled = displayRating >= value
    const half = !filled && displayRating >= value - 0.5

    return { value, filled, half }
  })

  return (
    <div
      className={cn('inline-flex items-center', dim.container, className)}
      role={interactive ? 'radiogroup' : 'img'}
      aria-label={`Rating: ${rating} out of ${maxRating}`}
    >
      {stars.map(({ value, filled, half }) => (
        <button
          key={value}
          type="button"
          disabled={!interactive}
          aria-label={`${value} star${value > 1 ? 's' : ''}`}
          aria-checked={interactive ? filled : undefined}
          role={interactive ? 'radio' : undefined}
          className={cn(
            'transition-colors',
            interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default',
            !interactive && 'pointer-events-none',
          )}
          onClick={() => {
            if (interactive && onChange) {
              onChange(value)
            }
          }}
          onMouseEnter={() => {
            if (interactive) setHovered(value)
          }}
          onMouseLeave={() => {
            if (interactive) setHovered(0)
          }}
        >
          {half ? (
            <StarHalf
              size={dim.star}
              className="fill-amber-400 text-amber-400"
            />
          ) : (
            <Star
              size={dim.star}
              className={cn(
                filled
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-none text-muted-foreground/30',
              )}
            />
          )}
        </button>
      ))}
      {!interactive && (
        <span className="ml-1.5 text-xs text-muted-foreground">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  )
}
