interface QuickActionCardProps {
  label: string
  description?: string
  icon: React.ReactNode
  gradient: string      // CSS gradient string
  onClick: () => void
}

export function QuickActionCard({ label, description, icon, gradient, onClick }: QuickActionCardProps) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col gap-3 p-4 rounded-2xl border border-white/5 bg-black/40 backdrop-blur-md shadow-sm transition-all duration-300 text-left w-full hover:border-white/20 hover:shadow-xl hover:-translate-y-0.5 group cursor-pointer"
    >
      {/* Icon */}
      <div 
        className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-inner group-hover:scale-110 transition-transform duration-300"
        style={{ background: gradient }}
      >
        {icon}
      </div>

      {/* Text */}
      <div>
        <div className="font-syne font-bold text-sm text-foreground mb-1">
          {label}
        </div>
        {description && (
          <div className="font-space text-xs text-muted-foreground/80 leading-relaxed">
            {description}
          </div>
        )}
      </div>
    </button>
  )
}
