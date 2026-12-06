import { describe, it, expect } from 'vitest'
import { execute } from './index'

describe('node: wait-duration', () => {
  it('should successfully wait and return original payload', async () => {
    const config = { durationMs: 200 }
    const input = { testProp: 'abc' }
    
    const start = Date.now()
    const result = await execute(config, input)
    const elapsed = Date.now() - start
    
    expect(result.success).toBe(true)
    expect(result.data.testProp).toBe('abc')
    expect(result.data.metadata.delayedMs).toBe(200)
    
    // Allow a small margin of error (JS timers are not 100% perfectly rigid)
    expect(elapsed).toBeGreaterThanOrEqual(180)
  })
})
