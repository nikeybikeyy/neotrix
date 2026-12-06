type BadgeVariant = 'violet'|'teal'|'pink'|'orange'|'blue'|'green'|'red'|'gray'|'success'|'ghost'|'accent'|'outline'
type BadgeSize = 'sm' | 'md' | 'lg'

const BADGE_STYLES: Record<BadgeVariant, React.CSSProperties> = {
  violet: { background:'rgba(123,47,190,0.14)', color:'#C77DFF', border:'1px solid rgba(123,47,190,0.28)' },
  teal:   { background:'rgba(0,229,204,0.10)',  color:'#00FFD1', border:'1px solid rgba(0,229,204,0.25)' },
  pink:   { background:'rgba(255,0,110,0.10)',  color:'#FF4D9E', border:'1px solid rgba(255,0,110,0.25)' },
  orange: { background:'rgba(255,107,0,0.10)',  color:'#FDBA74', border:'1px solid rgba(255,107,0,0.25)' },
  blue:   { background:'rgba(59,130,246,0.10)', color:'#93C5FD', border:'1px solid rgba(59,130,246,0.25)' },
  green:  { background:'rgba(16,185,129,0.10)', color:'#6EE7B7', border:'1px solid rgba(16,185,129,0.25)' },
  red:    { background:'rgba(239,68,68,0.10)',  color:'#FCA5A5', border:'1px solid rgba(239,68,68,0.25)' },
  gray:   { background:'rgba(107,114,128,0.10)',color:'#9CA3AF', border:'1px solid rgba(107,114,128,0.25)' },
  success:{ background:'rgba(16,185,129,0.10)', color:'#6EE7B7', border:'1px solid rgba(16,185,129,0.25)' },
  ghost:  { background:'transparent', color:'var(--tx)', border:'1px solid transparent' },
  accent: { background:'rgba(123,47,190,0.14)', color:'#C77DFF', border:'1px solid rgba(123,47,190,0.28)' },
  outline:{ background:'transparent', color:'var(--mt)', border:'1px solid var(--br)' },
}

const BADGE_SIZES: Record<BadgeSize, React.CSSProperties> = {
  sm: { padding:'1px 6px',  fontSize:'9px',  borderRadius:'20px' },
  md: { padding:'2px 8px',  fontSize:'10px', borderRadius:'20px' },
  lg: { padding:'3px 10px', fontSize:'11px', borderRadius:'20px' },
}

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant: BadgeVariant
  size?: BadgeSize
  children: React.ReactNode
  dot?: boolean         // renders colored dot before text
  pulse?: boolean       // adds pulseDot animation to dot
  icon?: React.ReactNode
  style?: React.CSSProperties
  className?: string
}

export function Badge({ variant, size='md', children, dot, pulse, icon, style, className, ...props }: BadgeProps) {
  const dotColor = {
    violet:'#C77DFF', teal:'#00FFD1', pink:'#FF4D9E', orange:'#FDBA74',
    blue:'#93C5FD', green:'#6EE7B7', red:'#FCA5A5', gray:'#9CA3AF',
    success:'#6EE7B7', ghost:'transparent', accent:'#C77DFF', outline:'#9CA3AF',
  }[variant]

  return (
    <span className={className} style={{
      display:'inline-flex', alignItems:'center', gap:'5px',
      fontFamily:"'Syne',sans-serif", fontWeight:700, textTransform:'uppercase',
      letterSpacing:'0.5px', whiteSpace:'nowrap',
      ...BADGE_STYLES[variant], ...BADGE_SIZES[size], ...style,
    }} {...props}>
      {dot && (
        <span style={{
          width:'5px', height:'5px', borderRadius:'50%',
          background:dotColor, flexShrink:0,
          ...(pulse ? { animation:'pulseDot 2s ease-in-out infinite', boxShadow:`0 0 0 0 ${dotColor}` } : {}),
        }} />
      )}
      {icon && <span style={{ display:'flex', flexShrink:0 }}>{icon}</span>}
      {children}
    </span>
  )
}
