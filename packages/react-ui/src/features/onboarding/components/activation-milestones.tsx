import { useMemo } from 'react'
import { CheckIcon, Lock, Sparkles, Timer } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { Milestone } from '../hooks/use-onboarding'

const ICON_MAP: Record<string, React.ReactNode> = {
  sparkles: <Sparkles className="h-4 w-4" />,
  timer: <Timer className="h-4 w-4" />,
  check: <CheckIcon className="h-4 w-4" />,
}

interface ActivationMilestonesProps {
  milestones: Milestone[]
}

export function ActivationMilestones({ milestones }: ActivationMilestonesProps) {
  const achieved = useMemo(() => milestones.filter((m) => m.achieved), [milestones])
  const completion = useMemo(
    () => (milestones.length > 0 ? Math.round((achieved.length / milestones.length) * 100) : 0),
    [milestones, achieved],
  )

  return (
    <div className="space-y-4 rounded-xl border border-border/50 bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Activation Milestones</h3>
        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
          {achieved.length}/{milestones.length}
        </span>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <span>Overall completion</span>
          <span>{completion}%</span>
        </div>
        <Progress value={completion} className="h-1.5" indicatorClassName="bg-success" />
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {milestones.map((milestone) => {
          const isNewlyAchieved = milestone.achieved && achieved.length <= 3
          return (
            <div
              key={milestone.id}
              className={cn(
                'relative rounded-lg border p-3 transition-all duration-300',
                milestone.achieved
                  ? 'border-success/20 bg-success/[0.03]'
                  : 'border-border/50 bg-secondary/50',
                isNewlyAchieved && 'animate-spring-bounce',
              )}
            >
              {isNewlyAchieved && (
                <div className="absolute -right-1 -top-1">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                </div>
              )}

              <div className="flex items-start gap-2.5">
                <div
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                    milestone.achieved
                      ? 'bg-success/10 text-success'
                      : 'bg-muted text-muted-foreground',
                  )}
                >
                  {milestone.achieved ? (
                    <CheckIcon className="h-4 w-4" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      'text-xs font-medium',
                      milestone.achieved ? 'text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    {milestone.title}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-muted-foreground">
                    {milestone.description}
                  </p>
                  {milestone.achievedDate && (
                    <p className="mt-1 text-[10px] text-success">
                      Achieved {milestone.achievedDate}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
