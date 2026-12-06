import * as React from "react"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`animate-pulse rounded-md bg-muted ${className || ''}`}
      style={{ background: 'var(--s2)' }}
      {...props}
    />
  )
}

function SkeletonList({
  numberOfItems = 3,
  className,
  ...props
}: { numberOfItems?: number } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="flex flex-col gap-2 w-full">
      {Array.from({ length: numberOfItems }).map((_, i) => (
        <Skeleton key={i} className={`h-10 w-full ${className || ''}`} {...props} />
      ))}
    </div>
  )
}

export { Skeleton, SkeletonList, Skeleton as DashboardSkeleton }
