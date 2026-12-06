import { cn } from '@/lib/utils'
import { Skeleton } from './skeleton'
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from 'lucide-react'

interface DataCardProps {
  title: string
  value: string | number
  description?: string
  icon?: React.ReactNode
  trend?: { value: number; positive: boolean }
  className?: string
  valueClassName?: string
  onClick?: () => void
}

export function DataCard({ title, value, description, icon, trend, className, valueClassName, onClick }: DataCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border bg-card p-5 text-card-foreground shadow-sm transition-all duration-150',
        onClick && 'cursor-pointer card-hover',
        className,
      )}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter') onClick() } : undefined}
      aria-label={onClick ? `${title}: ${value}. Click for details.` : undefined}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1 flex-1 min-w-0">
          <p className="text-sm font-medium text-muted-foreground truncate">{title}</p>
          <p className={cn('text-2xl font-semibold tracking-tight', valueClassName)}>{value}</p>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        {icon && (
          <div className="shrink-0 p-2 rounded-lg bg-muted/50 text-muted-foreground">
            {icon}
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-3 flex items-center gap-1.5">
          {trend.positive ? (
            <ArrowUpIcon className="h-3.5 w-3.5 text-success" />
          ) : (
            <ArrowDownIcon className="h-3.5 w-3.5 text-error" />
          )}
          <span className={cn(
            'text-xs font-medium',
            trend.positive ? 'text-success' : 'text-error',
          )}>
            {trend.positive ? '+' : ''}{trend.value}%
          </span>
          <span className="text-xs text-muted-foreground">vs last period</span>
        </div>
      )}
    </div>
  )
}

export function DataCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-3 w-40" />
      </div>
    </div>
  )
}
