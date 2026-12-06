'use client'
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'teal' | 'outline'
type Size    = 'xs' | 'sm' | 'md' | 'lg'

const VARIANT_STYLES: Record<Variant, React.CSSProperties> = {
  primary:   { background:'linear-gradient(135deg,#7B2FBE,#00E5CC)', color:'#ffffff', border:'none' },
  secondary: { background:'transparent', color:'var(--tx)', border:'1px solid var(--br2)' },
  ghost:     { background:'transparent', color:'var(--mt)', border:'1px solid transparent' },
  danger:    { background:'rgba(239,68,68,0.08)', color:'#FCA5A5', border:'1px solid rgba(239,68,68,0.3)' },
  teal:      { background:'rgba(0,229,204,0.10)', color:'var(--t2)', border:'1px solid rgba(0,229,204,0.25)' },
  outline:   { background:'transparent', color:'var(--v3)', border:'1px solid rgba(123,47,190,0.35)' },
}

const SIZE_STYLES: Record<Size, React.CSSProperties> = {
  xs: { height:'26px', padding:'0 10px', fontSize:'11px', borderRadius:'6px', gap:'5px' },
  sm: { height:'30px', padding:'0 14px', fontSize:'12px', borderRadius:'7px', gap:'6px' },
  md: { height:'36px', padding:'0 20px', fontSize:'13px', borderRadius:'9px', gap:'7px' },
  lg: { height:'44px', padding:'0 28px', fontSize:'14px', borderRadius:'10px', gap:'8px' },
}

interface NtButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  icon?: ReactNode
  iconRight?: ReactNode
  fullWidth?: boolean
}

export const NtButton = forwardRef<HTMLButtonElement, NtButtonProps>(
  ({ variant='primary', size='md', loading, icon, iconRight, fullWidth, children, style, disabled, ...props }, ref) => {
    const isDisabled = disabled || loading

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: "'Syne', sans-serif",
          fontWeight: 700,
          cursor: isDisabled ? 'not-allowed' : 'pointer',
          transition: 'all 0.15s ease',
          userSelect: 'none',
          whiteSpace: 'nowrap',
          opacity: isDisabled ? 0.45 : 1,
          width: fullWidth ? '100%' : undefined,
          flexShrink: 0,
          ...VARIANT_STYLES[variant],
          ...SIZE_STYLES[size],
          ...style,
        }}
        onMouseEnter={e => {
          if (!isDisabled) {
            if (variant === 'primary') {
              e.currentTarget.style.filter = 'brightness(1.09)'
              e.currentTarget.style.transform = 'translateY(-1px)'
            } else if (variant === 'secondary') {
              e.currentTarget.style.background = 'var(--s2)'
              e.currentTarget.style.borderColor = 'var(--br3)'
            } else if (variant === 'ghost') {
              e.currentTarget.style.background = 'var(--s2)'
              e.currentTarget.style.color = 'var(--tx)'
            } else if (variant === 'danger') {
              e.currentTarget.style.background = 'rgba(239,68,68,0.16)'
              e.currentTarget.style.borderColor = 'rgba(239,68,68,0.5)'
            } else if (variant === 'teal') {
              e.currentTarget.style.background = 'rgba(0,229,204,0.18)'
            } else if (variant === 'outline') {
              e.currentTarget.style.background = 'rgba(123,47,190,0.10)'
            }
          }
        }}
        onMouseLeave={e => {
          e.currentTarget.style.filter = ''
          e.currentTarget.style.transform = ''
          Object.assign(e.currentTarget.style, VARIANT_STYLES[variant])
        }}
        onMouseDown={e => {
          if (!isDisabled) e.currentTarget.style.transform = 'scale(0.97)'
        }}
        onMouseUp={e => {
          e.currentTarget.style.transform = ''
        }}
        {...props}
      >
        {loading && (
          <span style={{
            width: '14px',
            height: '14px',
            border: '2px solid currentColor',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            flexShrink: 0,
            animation: 'spin 0.85s linear infinite',
          }} />
        )}
        {!loading && icon}
        {children}
        {!loading && iconRight}
      </button>
    )
  }
)
NtButton.displayName = 'NtButton'
