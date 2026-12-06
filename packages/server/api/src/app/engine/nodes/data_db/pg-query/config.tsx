import React from 'react'

export function ConfigForm({ register, errors }: any) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--tx)' }}>SQL Query</label>
        <p style={{ fontSize: '11px', color: 'var(--mt)', margin: '4px 0 8px 0' }}>
          Example: <code>SELECT * FROM users WHERE id = '&#123;&#123;input.userId&#125;&#125;'</code>
        </p>
        <textarea
          {...register('query')}
          rows={5}
          placeholder="SELECT * FROM table"
          style={{ width: '100%', padding: '8px', borderRadius: '6px', background: 'var(--bg)', color: 'var(--tx)', border: '1px solid var(--br)', fontFamily: 'monospace' }}
        />
        {errors.query && <span style={{ color: 'var(--error)', fontSize: '11px' }}>{errors.query.message}</span>}
      </div>
    </div>
  )
}
