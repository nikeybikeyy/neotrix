import React from 'react'

export function ConfigForm({ register, errors }: any) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--tx)' }}>Condition Expression</label>
        <p style={{ fontSize: '11px', color: 'var(--mt)', margin: '4px 0 8px 0' }}>
          Evaluate incoming data. Example: <code>input.score &gt; 5</code>
        </p>
        <textarea
          {...register('condition')}
          placeholder="input.field === 'value'"
          rows={3}
          style={{ width: '100%', padding: '8px', borderRadius: '6px', background: 'var(--bg)', color: 'var(--tx)', border: '1px solid var(--br)' }}
        />
        {errors.condition && <span style={{ color: 'var(--error)', fontSize: '11px' }}>{errors.condition.message}</span>}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input type="checkbox" id="continueBoth" {...register('continueOnBothBranches')} />
        <label htmlFor="continueBoth" style={{ fontSize: '12px', color: 'var(--tx)' }}>
          Continue execution on both branches (outputting to matching port)
        </label>
      </div>
    </div>
  )
}
