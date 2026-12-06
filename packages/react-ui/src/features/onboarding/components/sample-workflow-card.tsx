import { ChevronRight, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { SampleWorkflow } from '../hooks/use-onboarding'

interface SampleWorkflowCardProps {
  workflow: SampleWorkflow
  onView: (workflowId: string) => void
}

const NODE_COLORS: Record<string, string> = {
  trigger: 'bg-primary/10 text-primary border-primary/20',
  process: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  output: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
}

export function SampleWorkflowCard({ workflow, onView }: SampleWorkflowCardProps) {
  return (
    <div className="group rounded-xl border border-border/50 bg-card p-4 transition-all duration-200 hover:border-border hover:shadow-md">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold">{workflow.name}</h3>
          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
            {workflow.description}
          </p>
        </div>
      </div>

      <div className="mb-3 flex items-center gap-1.5 overflow-x-auto py-2">
        {workflow.nodes.map((node, index) => (
          <div key={index} className="flex items-center gap-1.5">
            <div
              className={cn(
                'flex h-8 shrink-0 items-center justify-center rounded-lg border px-3 text-[10px] font-medium whitespace-nowrap',
                NODE_COLORS[node.type] ?? 'bg-muted text-muted-foreground border-border/50',
              )}
            >
              {node.label}
            </div>
            {index < workflow.nodes.length - 1 && (
              <ChevronRight className="h-3 w-3 shrink-0 text-muted-foreground/50" />
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-[11px] text-muted-foreground">
          {workflow.stepsCount} step{workflow.stepsCount !== 1 ? 's' : ''}
        </span>
        <Button
          variant="secondary"
          size="xs"
          icon={<Eye className="h-3.5 w-3.5" />}
          onClick={() => onView(workflow.id)}
        >
          View
        </Button>
      </div>
    </div>
  )
}
