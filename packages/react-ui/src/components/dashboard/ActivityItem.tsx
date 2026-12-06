import { CheckCircle2, XCircle, Zap, MessageCircle, ListTodo } from 'lucide-react'

interface ActivityItemProps {
  actionType: string
  description: string
  success: boolean
  durationMs?: number
  agentName?: string
  agentAvatarUrl?: string
  createdAt: string
}

const ACTION_ICONS: Record<string, React.ReactNode> = {
  chat_message:    <MessageCircle className="w-3 h-3" />,
  task_created:    <ListTodo className="w-3 h-3" />,
  task_completed:  <CheckCircle2 className="w-3 h-3" />,
  tool_called:     <Zap className="w-3 h-3" />,
  agent_created:   <CheckCircle2 className="w-3 h-3" />,
  agent_updated:   <Zap className="w-3 h-3" />,
}

function relTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

export function ActivityItem({
  actionType, description, success, durationMs, agentName, agentAvatarUrl, createdAt,
}: ActivityItemProps) {
  const icon = ACTION_ICONS[actionType] ?? <Zap className="w-3 h-3" />
  const iconColorClass = success ? 'text-[#00E5CC]' : 'text-[#FE6B8B]'
  const initial = agentName?.charAt(0)?.toUpperCase() ?? '?'

  return (
    <div className="flex items-start gap-3 py-3 border-b border-border/40 hover:bg-white/5 px-2 rounded-lg transition-colors group">
      {/* Avatar */}
      <div className="relative w-8 h-8 rounded-lg shrink-0">
        {agentAvatarUrl ? (
          <img src={agentAvatarUrl} alt={agentName} className="w-full h-full rounded-lg object-cover" />
        ) : (
          <div className="w-full h-full rounded-lg flex items-center justify-center font-syne font-black text-xs text-white bg-gradient-to-br from-primary to-[#00E5CC]">
            {initial}
          </div>
        )}
        {/* Action icon badge */}
        <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-card border-2 border-background flex items-center justify-center ${iconColorClass}`}>
          {icon}
        </div>
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <div className="font-space text-xs text-foreground truncate group-hover:text-primary transition-colors">
          {description}
        </div>
        <div className="flex gap-2 mt-1 items-center">
          {agentName && (
            <span className="font-space text-[10px] font-bold text-muted-foreground">
              {agentName}
            </span>
          )}
          {durationMs !== undefined && (
            <span className="font-mono text-[10px] text-muted-foreground/60">
              {durationMs < 1000 ? `${durationMs}ms` : `${(durationMs / 1000).toFixed(1)}s`}
            </span>
          )}
          {!success && (
            <XCircle className="w-2.5 h-2.5 text-[#FE6B8B]" />
          )}
        </div>
      </div>

      {/* Time */}
      <span className="font-space text-[10px] text-muted-foreground/60 shrink-0 pt-0.5">
        {relTime(createdAt)}
      </span>
    </div>
  )
}
