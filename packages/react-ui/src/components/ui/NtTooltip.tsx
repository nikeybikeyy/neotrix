'use client'
import { useState, useRef, useCallback, type ReactNode } from 'react'

type Placement = 'top' | 'bottom' | 'left' | 'right'

interface NtTooltipProps {
  content: ReactNode
  children: ReactNode
  placement?: Placement
  delay?: number
  disabled?: boolean
}

export function NtTooltip({ content, children, placement = 'top', delay = 200, disabled }: NtTooltipProps) {
  const [visible, setVisible] = useState(false)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const timerRef = useRef<ReturnType<typeof setTimeout>>()
  const triggerRef = useRef<HTMLDivElement>(null)

  const show = useCallback(() => {
    if (disabled) return
    timerRef.current = setTimeout(() => {
      if (!triggerRef.current) return
      const rect = triggerRef.current.getBoundingClientRect()
      const x = placement === 'left' ? rect.left - 8
               : placement === 'right' ? rect.right + 8
               : rect.left + rect.width / 2
      const y = placement === 'top' ? rect.top - 8
               : placement === 'bottom' ? rect.bottom + 8
               : rect.top + rect.height / 2
      setPos({ x, y })
      setVisible(true)
    }, delay)
  }, [delay, disabled, placement])

  const hide = useCallback(() => {
    clearTimeout(timerRef.current)
    setVisible(false)
  }, [])

  const tooltipStyle: React.CSSProperties = {
    position: 'fixed',
    zIndex: 9999,
    background: 'var(--s2)',
    border: '1px solid var(--br)',
    borderRadius: '8px',
    padding: '6px 10px',
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: '12px',
    color: 'var(--tx)',
    maxWidth: '240px',
    lineHeight: 1.5,
    whiteSpace: 'normal',
    boxShadow: '0 4px 16px rgba(0,0,0,0.45)',
    pointerEvents: 'none',
    opacity: visible ? 1 : 0,
    transition: 'opacity 0.12s ease, transform 0.12s ease',
    ...(placement === 'top' ? { bottom: `calc(100vh - ${pos.y}px + 6px)`, left: pos.x, transform: 'translateX(-50%)' } : {}),
    ...(placement === 'bottom' ? { top: `${pos.y + 6}px`, left: pos.x, transform: 'translateX(-50%)' } : {}),
    ...(placement === 'left' ? { right: `calc(100vw - ${pos.x}px + 6px)`, top: pos.y, transform: 'translateY(-50%)' } : {}),
    ...(placement === 'right' ? { left: `${pos.x + 6}px`, top: pos.y, transform: 'translateY(-50%)' } : {}),
  }

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        style={{ display: 'contents' }}
      >
        {children}
      </div>
      {visible && (
        <div style={tooltipStyle} role="tooltip">
          {content}
        </div>
      )}
    </>
  )
}
