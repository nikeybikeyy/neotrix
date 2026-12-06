import { useEffect, useState, useCallback } from 'react'
import { Plus, Search } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import type { SortOption, TabOption } from '../types'

interface MarketplaceHeaderProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  activeTab: TabOption
  onTabChange: (tab: TabOption) => void
  sortBy: SortOption
  onSortChange: (sort: SortOption) => void
  totalResults: number
  onPublish: () => void
  className?: string
}

const TABS: { value: TabOption; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'agent', label: 'Agents' },
  { value: 'workflow', label: 'Workflows' },
  { value: 'prompt', label: 'Prompts' },
]

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'installs', label: 'Most Installed' },
]

export function MarketplaceHeader({
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
  sortBy,
  onSortChange,
  totalResults,
  onPublish,
  className,
}: MarketplaceHeaderProps) {
  const [localQuery, setLocalQuery] = useState(searchQuery)

  useEffect(() => {
    setLocalQuery(searchQuery)
  }, [searchQuery])

  const debouncedSearch = useCallback(
    (() => {
      let timer: ReturnType<typeof setTimeout>
      return (value: string) => {
        clearTimeout(timer)
        timer = setTimeout(() => onSearchChange(value), 300)
      }
    })(),
    [onSearchChange],
  )

  const handleQueryChange = (value: string) => {
    setLocalQuery(value)
    debouncedSearch(value)
  }

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
          />
          <input
            type="text"
            value={localQuery}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search marketplace..."
            className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-1 focus:ring-ring transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-colors"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <Button
            variant="primary"
            size="sm"
            icon={<Plus size={14} />}
            onClick={onPublish}
          >
            Publish
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex gap-1.5">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => onTabChange(tab.value)}
              className={cn(
                'rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
                activeTab === tab.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-muted-foreground">
          {totalResults} {totalResults === 1 ? 'result' : 'results'}
        </span>
      </div>
    </div>
  )
}
