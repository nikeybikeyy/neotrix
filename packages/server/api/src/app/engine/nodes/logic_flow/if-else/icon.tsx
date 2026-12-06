import React from 'react'

export function Icon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--v3)' }}>
      <path d="M12 4v16" />
      <path d="M8 8h8" />
      <path d="M8 16h8" />
    </svg>
  )
}
