import React from 'react'

export function ConfigForm({ register, errors }: any) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--tx)' }}>Duration (Milliseconds)</label>
        <p style={{ fontSize: '11px', color: 'var(--mt)', margin: '4px 0 8px 0' }}>
          Example: <code>5000</code> for 5 seconds.
        </p>
        <input
          type="number"
          step="100"
          min="100"
          max="3600000"
          {...register('durationMs', { valueAsNumber: true })}
          placeholder="5000"
          style={{ width: '100%', padding: '8px', borderRadius: '6px', background: 'var(--bg)', color: 'var(--tx)', border: '1px solid var(--br)' }}
        />
        {errors.durationMs && <span style={{ color: 'var(--error)', fontSize: '11px' }}>{errors.durationMs.message}</span>}
      </div>
    </div>
  )
}
