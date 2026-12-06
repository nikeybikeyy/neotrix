import { CheckIcon, Flag } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { SetupProgress } from '../hooks/use-onboarding'

interface SetupProgressTrackerProps {
  progress: SetupProgress
}

export function SetupProgressTracker({ progress }: SetupProgressTrackerProps) {
  const percentage = progress.totalSteps > 0
    ? Math.round((progress.completedSteps / progress.totalSteps) * 100)
    : 0

  return (
    <div className="space-y-5 rounded-xl border border-border/50 bg-card p-4 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
          <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r="28"
              fill="none"
              stroke="hsl(var(--border))"
              strokeWidth="4"
            />
            <circle
              cx="32"
              cy="32"
              r="28"
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 28}`}
              strokeDashoffset={`${2 * Math.PI * 28 * (1 - percentage / 100)}`}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <span className="absolute text-sm font-bold">{percentage}%</span>
        </div>
        <div className="space-y-0.5">
          <p className="text-sm font-semibold">Setup Progress</p>
          <p className="text-xs text-muted-foreground">
            {progress.completedSteps} of {progress.totalSteps} completed
          </p>
          {progress.tourCompleted && (
            <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success">
              <CheckIcon className="h-3 w-3" />
              Tour completed
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Flag className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs font-medium text-muted-foreground">Milestones</span>
        </div>
        <div className="space-y-2">
          {progress.milestones.map((milestone) => (
            <div key={milestone.id} className="flex items-center gap-2">
              <div
                className={cn(
                  'flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors',
                  milestone.achieved
                    ? 'bg-success/10 text-success'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                {milestone.achieved ? (
                  <CheckIcon className="h-3 w-3" />
                ) : (
                  <div className="h-2 w-2 rounded-full bg-muted-foreground/40" />
                )}
              </div>
              <span
                className={cn(
                  'text-xs',
                  milestone.achieved ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {milestone.title}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-medium text-muted-foreground">Tour completion</span>
          <span className="text-[10px] font-medium text-muted-foreground">
            {progress.completedSteps}/{progress.totalSteps}
          </span>
        </div>
        <Progress value={percentage} className="h-1.5" />
      </div>
    </div>
  )
}

export function SetupProgressTrackerSkeleton() {
  return (
    <div className="space-y-5 rounded-xl border border-border/50 bg-card p-4">
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 animate-pulse rounded-full bg-muted" />
        <div className="space-y-2">
          <div className="h-4 w-24 animate-pulse rounded bg-muted" />
          <div className="h-3 w-32 animate-pulse rounded bg-muted" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 w-20 animate-pulse rounded bg-muted" />
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-4 w-full animate-pulse rounded bg-muted" />
          ))}
        </div>
      </div>
      <div className="h-1.5 w-full animate-pulse rounded-full bg-muted" />
    </div>
  )
}
