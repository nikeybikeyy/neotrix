import { useEffect, useRef, useState } from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface StatCardProps {
  label: string
  value: number
  delta?: number          // percent change vs previous period
  icon?: React.ReactNode
  accent?: string         // CSS color string for the icon bg
  loading?: boolean
}

function useCountUp(target: number, duration = 900) {
  const [count, setCount] = useState(0)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (target === 0) { setCount(0); return }
    const start = performance.now()
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 3)   // ease-out-cubic
      setCount(Math.round(ease * target))
      if (progress < 1) rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafRef.current)
  }, [target, duration])

  return count
}

export function StatCard({ label, value, delta, icon, accent = '#7B2FBE', loading = false }: StatCardProps) {
  const displayed = useCountUp(loading ? 0 : value)

  const deltaDir = delta === undefined ? null : delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat'
  const deltaColor = deltaDir === 'up' ? 'text-[#00E5CC]' : deltaDir === 'down' ? 'text-[#FE6B8B]' : 'text-muted-foreground'
  const DeltaIcon = deltaDir === 'up' ? TrendingUp : deltaDir === 'down' ? TrendingDown : Minus

  return (
    <div className="relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-white/5 bg-black/40 backdrop-blur-md p-5 pb-6 shadow-lg transition-all duration-300 hover:border-white/20 hover:shadow-2xl group">
      {/* ambient glow */}
      <div 
        className="absolute -top-5 -right-5 w-20 h-20 rounded-full opacity-[0.15] blur-2xl pointer-events-none transition-opacity duration-300 group-hover:opacity-[0.25]"
        style={{ background: accent }} 
      />

      {/* Header row */}
      <div className="flex items-center justify-between z-10">
        <span className="font-space text-xs font-bold text-muted-foreground uppercase tracking-widest">
          {label}
        </span>
        {icon && (
          <div 
            className="flex items-center justify-center w-8 h-8 rounded-lg shadow-inner backdrop-blur-md z-10"
            style={{ background: `${accent}1a`, border: `1px solid ${accent}33`, color: accent }}
          >
            {icon}
          </div>
        )}
      </div>

      {/* Value */}
      {loading ? (
        <div className="h-10 w-3/5 rounded-lg bg-card/40 animate-pulse z-10" />
      ) : (
        <div className="font-syne text-4xl font-black text-foreground leading-none tracking-tighter drop-shadow-sm z-10">
          {displayed.toLocaleString()}
        </div>
      )}

      {/* Delta */}
      {delta !== undefined && !loading && deltaDir !== null && (
        <div className={`flex items-center gap-1.5 z-10 ${deltaColor}`}>
          <DeltaIcon className="w-3.5 h-3.5" />
          <span className="font-space text-xs font-bold">
            {Math.abs(delta)}% vs last 7d
          </span>
        </div>
      )}
    </div>
  )
}
