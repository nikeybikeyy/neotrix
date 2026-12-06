import { Link } from 'react-router-dom'

interface AgentMiniCardProps {
  id: string
  name: string
  role?: string
  status: 'ACTIVE' | 'PAUSED' | 'DRAFT'
  avatarUrl?: string
  lastActiveAt?: string
}

const STATUS_COLOR: Record<string, string> = {
  ACTIVE: 'bg-[#00E5CC]',
  PAUSED: 'bg-[#FF9800]',
  DRAFT:  'bg-muted-foreground',
}

const STATUS_TEXT_COLOR: Record<string, string> = {
  ACTIVE: 'text-[#00E5CC]',
  PAUSED: 'text-[#FF9800]',
  DRAFT:  'text-muted-foreground',
}

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  DRAFT:  'Draft',
}

function Avatar({ name, avatarUrl, size = 44 }: { name: string; avatarUrl?: string; size?: number }) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className="rounded-xl object-cover shrink-0"
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <div 
      className="rounded-xl shrink-0 flex items-center justify-center font-syne font-black text-white bg-gradient-to-br from-primary to-[#00E5CC]"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) + 'px' }}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  )
}

export function AgentMiniCard({ id, name, role, status, avatarUrl, lastActiveAt }: AgentMiniCardProps) {
  const dotColorClass = STATUS_COLOR[status] ?? 'bg-muted-foreground'
  const textColorClass = STATUS_TEXT_COLOR[status] ?? 'text-muted-foreground'
  const isActive = status === 'ACTIVE'

  const relativeTime = lastActiveAt
    ? (() => {
        const diff = Date.now() - new Date(lastActiveAt).getTime()
        const m = Math.floor(diff / 60000)
        if (m < 1) return 'just now'
        if (m < 60) return `${m}m ago`
        const h = Math.floor(m / 60)
        if (h < 24) return `${h}h ago`
        return `${Math.floor(h / 24)}d ago`
      })()
    : null

  return (
    <Link to={`/agents/${id}/chat`} className="no-underline block group">
      <div className="flex items-center gap-3 p-4 rounded-2xl border border-white/5 bg-black/40 backdrop-blur-md shadow-sm transition-all duration-300 group-hover:border-primary/40 group-hover:shadow-lg group-hover:-translate-y-0.5">
        
        {/* Avatar */}
        <div className="relative">
          <Avatar name={name} avatarUrl={avatarUrl} />
          {/* Status dot */}
          <div
            className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-background ${dotColorClass} ${isActive ? 'animate-pulse' : ''}`}
          />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="font-syne font-bold text-sm text-foreground truncate">
            {name}
          </div>
          {role && (
            <div className="font-space text-xs text-muted-foreground truncate">
              {role}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className={`font-space text-[10px] font-bold uppercase tracking-wider ${textColorClass}`}>
            {STATUS_LABEL[status]}
          </span>
          {relativeTime && (
            <span className="font-space text-[10px] text-muted-foreground/60">
              {relativeTime}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
