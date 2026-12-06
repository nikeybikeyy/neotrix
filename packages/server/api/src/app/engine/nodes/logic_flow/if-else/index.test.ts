import { describe, it, expect } from 'vitest'
import { execute } from './index'

describe('node: if-else', () => {
  it('should evaluate true branch correctly', async () => {
    const config = { condition: 'input.price > 100', continueOnBothBranches: false }
    const input = { price: 150 }
    
    const result = await execute(config, input)
    
    expect(result.success).toBe(true)
    expect(result.data.result).toBe(true)
    expect(result.data.data.price).toBe(150)
  })

  it('should evaluate false branch correctly', async () => {
    const config = { condition: 'input.price > 100', continueOnBothBranches: false }
    const input = { price: 50 }
    
    const result = await execute(config, input)
    
    expect(result.success).toBe(true)
    expect(result.data.result).toBe(false)
  })

  it('should handle missing fields safely', async () => {
    const config = { condition: 'input.missing === undefined', continueOnBothBranches: false }
    const input = { exists: 1 }
    
    const result = await execute(config, input)
    
    expect(result.success).toBe(true)
    expect(result.data.result).toBe(true)
  })

  it('should timeout on infinite loops', async () => {
    const config = { condition: 'while(true){}', continueOnBothBranches: false }
    
    await expect(execute(config, {})).rejects.toThrow(/TIMEOUT/)
  })

  it('should throw eval error on malicious code accessing globals', async () => {
    const config = { condition: 'process.exit(1)', continueOnBothBranches: false }
    
    await expect(execute(config, {})).rejects.toThrow(/process is not defined/)
  })
})
