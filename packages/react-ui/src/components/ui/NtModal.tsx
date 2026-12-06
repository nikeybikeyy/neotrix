'use client'
import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { createPortal } from 'react-dom'

type ModalSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'

const MAX_WIDTHS: Record<ModalSize, string> = {
  xs:   '360px',
  sm:   '440px',
  md:   '560px',
  lg:   '720px',
  xl:   '920px',
  '2xl':'1100px',
  full: '94vw',
}

interface NtModalProps {
  open: boolean
  onClose: () => void
  title?: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  size?: ModalSize
  hideClose?: boolean
  closeOnOutsideClick?: boolean
  preventScroll?: boolean
}

export function NtModal({
  open, onClose, title, description, children, footer,
  size='md', hideClose=false, closeOnOutsideClick=true, preventScroll=true,
}: NtModalProps) {

  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  useEffect(() => {
    if (!preventScroll) return
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open, preventScroll])

  if (!open) return null

  const content = (
    <div
      onClick={e => { if (closeOnOutsideClick && e.target === e.currentTarget) onClose() }}
      style={{
        position:'fixed', inset:0, zIndex:200,
        display:'flex', alignItems:'center', justifyContent:'center', padding:'16px',
        background:'rgba(4,3,10,0.88)', backdropFilter:'blur(10px) saturate(120%)',
      }}
    >
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
        className="bounce-in"
        style={{
          width:'100%',
          maxWidth: size==='full' ? '94vw' : MAX_WIDTHS[size],
          maxHeight: size==='full' ? '94vh' : '90vh',
          background:'var(--s1)',
          border:'1px solid var(--br2)',
          borderRadius:'16px',
          display:'flex',
          flexDirection:'column',
          overflow:'hidden',
          boxShadow:'0 24px 64px rgba(0,0,0,0.65), 0 0 0 1px rgba(123,47,190,0.07)',
          position:'relative',
        }}
      >
        {(title || !hideClose) && (
          <div style={{
            padding:'20px 24px 16px',
            borderBottom:'1px solid var(--br)',
            display:'flex',
            alignItems:'flex-start',
            gap:'12px',
            flexShrink:0,
          }}>
            <div style={{ flex:1 }}>
              {title && (
                <h2
                  id="modal-title"
                  style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:'18px',
                           color:'var(--tx)', margin:0, lineHeight:1.3 }}
                >
                  {title}
                </h2>
              )}
              {description && (
                <p style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'13px',
                            color:'var(--mt)', marginTop:'5px', lineHeight:1.5 }}>
                  {description}
                </p>
              )}
            </div>
            {!hideClose && (
              <button
                onClick={onClose}
                aria-label="Close modal"
                style={{
                  width:'30px', height:'30px', borderRadius:'8px', flexShrink:0,
                  border:'1px solid var(--br)', background:'transparent',
                  color:'var(--mt)', cursor:'pointer', display:'flex',
                  alignItems:'center', justifyContent:'center',
                  transition:'all 0.12s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'var(--s2)'
                  e.currentTarget.style.color = 'var(--tx)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'transparent'
                  e.currentTarget.style.color = 'var(--mt)'
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}

        <div style={{ flex:1, overflowY:'auto', padding:'16px 24px 24px' }}>
          {children}
        </div>

        {footer && (
          <div style={{
            padding:'14px 24px',
            borderTop:'1px solid var(--br)',
            display:'flex',
            alignItems:'center',
            justifyContent:'flex-end',
            gap:'8px',
            flexShrink:0,
          }}>
            {footer}
          </div>
        )}
      </div>
    </div>
  )

  return typeof window !== 'undefined' ? createPortal(content, document.body) : null
}
