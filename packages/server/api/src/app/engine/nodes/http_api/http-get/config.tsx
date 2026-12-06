import React from 'react'

export function ConfigForm({ register, errors }: any) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--tx)' }}>Endpoint URL</label>
        <p style={{ fontSize: '11px', color: 'var(--mt)', margin: '4px 0 8px 0' }}>
          Example: <code>https://api.example.com/item/&#123;&#123;input.id&#125;&#125;</code>
        </p>
        <input
          type="url"
          {...register('url')}
          placeholder="https://api.github.com/users"
          style={{ width: '100%', padding: '8px', borderRadius: '6px', background: 'var(--bg)', color: 'var(--tx)', border: '1px solid var(--br)' }}
        />
        {errors.url && <span style={{ color: 'var(--error)', fontSize: '11px' }}>{errors.url.message}</span>}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input type="checkbox" id="validateStatus" {...register('validateStatus')} />
        <label htmlFor="validateStatus" style={{ fontSize: '12px', color: 'var(--tx)' }}>
          Fail node on HTTP Error (status &ge; 400)
        </label>
      </div>
    </div>
  )
}
