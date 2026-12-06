import { useState } from 'react'
import { CheckIcon, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { SampleAgent } from '../hooks/use-onboarding'

interface SampleAgentCardProps {
  agent: SampleAgent
  onInstall: (agentId: string) => void
  isInstalled: boolean
  onSelect: (agentId: string) => void
  selected: boolean
}

export function SampleAgentCard({ agent, onInstall, isInstalled, onSelect, selected }: SampleAgentCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(agent.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(agent.id)
        }
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'group relative cursor-pointer rounded-xl border bg-card p-4 transition-all duration-200',
        selected
          ? 'border-primary shadow-lg shadow-primary/10'
          : 'border-border/50 hover:border-primary/50 hover:shadow-md',
      )}
    >
      {isInstalled && (
        <div className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-success">
          <CheckIcon className="h-3 w-3 text-white" />
        </div>
      )}

      <div className="flex items-start gap-3">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-base font-bold text-white shadow-sm transition-transform duration-200 group-hover:scale-105"
          style={{ backgroundColor: agent.color }}
        >
          {agent.initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold">{agent.name}</h3>
            <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
              {agent.role}
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {agent.description}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {agent.skills.map((skill) => (
          <span
            key={skill}
            className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
          >
            {skill}
          </span>
        ))}
      </div>

      <div
        className={cn(
          'mt-3 flex justify-end transition-all duration-200',
          isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1',
        )}
      >
        <Button
          variant={isInstalled ? 'secondary' : 'primary'}
          size="xs"
          icon={isInstalled ? <CheckIcon className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
          onClick={(e) => {
            e.stopPropagation()
            if (!isInstalled) onInstall(agent.id)
          }}
          disabled={isInstalled}
        >
          {isInstalled ? 'Installed' : 'Install'}
        </Button>
      </div>
    </div>
  )
}
