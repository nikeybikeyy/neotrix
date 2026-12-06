import { describe, it, expect, vi } from 'vitest'
import { execute } from './index'

// Mock the PG client module since we do not have an actual external docker db active for these pure tests
vi.mock('pg', () => {
  return {
    Client: class {
      connect() { return Promise.resolve() }
      end() { return Promise.resolve() }
      query(sql: string) {
        if (sql.includes('syntax_error')) throw new Error('syntax error at or near')
        return Promise.resolve({ rows: [{ mock: 'data' }], rowCount: 1 })
      }
    }
  }
})

describe('node: pg-query', () => {
  it('should successfully templated fetch db data', async () => {
    const config = { query: 'SELECT * FROM test WHERE user = \'{{input.user}}\'', timeoutMs: 5000 }
    const credentials = { connectionString: 'postgres://root:p@localhost/db' }
    
    const result = await execute(config, { user: 'jack' }, credentials)
    expect(result.success).toBe(true)
    expect(result.data.rowCount).toBe(1)
    expect(result.data.rows[0].mock).toBe('data')
  })

  it('should throw credential error if missing connection info', async () => {
    const config = { query: 'SELECT 1', timeoutMs: 5000 }
    
    await expect(execute(config, {}, {})).rejects.toThrow(/Missing required PostgreSQL/)
  })

  it('should encapsulate DB query errors in NodeExecutionError boundary', async () => {
    const config = { query: 'SELECT syntax_error;', timeoutMs: 5000 }
    const credentials = { connectionString: 'postgres://root:p@localhost/db' }
    
    await expect(execute(config, {}, credentials)).rejects.toThrow(/syntax error at or near/)
  })
})
