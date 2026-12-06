interface EmptyStateProps {
  icon: string                 // emoji or simple string
  title: string                // short, specific headline
  description: string          // why it's empty + what to do
  ctaLabel?: string
  ctaHref?: string             // if provided → renders as <a>
  onCta?: () => void           // if provided without href → renders as <button>
  secondaryLabel?: string
  onSecondary?: () => void
  size?: 'sm' | 'md' | 'lg'
}

const SIZES = {
  sm: { padding:'40px 20px', iconSize:'48px', titleSize:'16px', descSize:'13px', radius:'14px' },
  md: { padding:'64px 24px', iconSize:'72px', titleSize:'18px', descSize:'14px', radius:'18px' },
  lg: { padding:'80px 32px', iconSize:'88px', titleSize:'22px', descSize:'15px', radius:'22px' },
}

export function EmptyState({ icon, title, description, ctaLabel, ctaHref, onCta,
                              secondaryLabel, onSecondary, size='md' }: EmptyStateProps) {
  const s = SIZES[size]
  return (
    <div
      className="page-enter"
      style={{
        display:'flex', flexDirection:'column', alignItems:'center',
        justifyContent:'center', textAlign:'center',
        padding:s.padding, gap:'14px',
      }}
    >
      <div style={{
        width:s.iconSize, height:s.iconSize, borderRadius:s.radius,
        background:'linear-gradient(135deg,#7B2FBE,#00E5CC)',
        display:'flex', alignItems:'center', justifyContent:'center',
        fontSize:`calc(${s.iconSize} * 0.44)`, marginBottom:'4px',
        boxShadow:'0 8px 24px rgba(123,47,190,0.25)',
      }}>
        {icon}
      </div>

      <h3 style={{
        fontFamily:"'Syne',sans-serif", fontWeight:700, color:'var(--tx)',
        fontSize:s.titleSize, margin:0, lineHeight:1.3,
      }}>
        {title}
      </h3>

      <p style={{
        fontFamily:"'Space Grotesk',sans-serif", fontSize:s.descSize,
        color:'var(--mt)', maxWidth:'360px', lineHeight:1.7, margin:0,
      }}>
        {description}
      </p>

      {ctaLabel && (
        ctaHref ? (
          <a
            href={ctaHref}
            style={{
              display:'inline-flex', alignItems:'center', gap:'8px',
              padding:'10px 24px', borderRadius:'9px', marginTop:'6px',
              background:'linear-gradient(135deg,#7B2FBE,#00E5CC)',
              color:'#fff', fontFamily:"'Syne',sans-serif", fontWeight:700,
              fontSize:'13px', textDecoration:'none', transition:'opacity 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.opacity='0.88'}
            onMouseLeave={e => e.currentTarget.style.opacity='1'}
          >
            {ctaLabel}
          </a>
        ) : (
          <button
            onClick={onCta}
            style={{
              display:'inline-flex', alignItems:'center', gap:'8px',
              padding:'10px 24px', borderRadius:'9px', marginTop:'6px',
              border:'none', cursor:'pointer',
              background:'linear-gradient(135deg,#7B2FBE,#00E5CC)',
              color:'#fff', fontFamily:"'Syne',sans-serif", fontWeight:700,
              fontSize:'13px', transition:'opacity 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.opacity='0.88'}
            onMouseLeave={e => e.currentTarget.style.opacity='1'}
          >
            {ctaLabel}
          </button>
        )
      )}

      {secondaryLabel && (
        <button
          onClick={onSecondary}
          style={{
            background:'none', border:'none', cursor:'pointer',
            fontSize:'13px', color:'var(--mt)',
            fontFamily:"'Space Grotesk',sans-serif",
            transition:'color 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.color='var(--v3)'}
          onMouseLeave={e => e.currentTarget.style.color='var(--mt)'}
        >
          {secondaryLabel}
        </button>
      )}
    </div>
  )
}
