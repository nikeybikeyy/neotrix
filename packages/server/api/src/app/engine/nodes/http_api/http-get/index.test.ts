import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest'
import { execute } from './index'
import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'

const server = setupServer(
  http.get('https://api.example.com/ok', () => {
    return HttpResponse.json({ success: true, item: 'test' })
  }),
  http.get('https://api.example.com/auth-fail', () => {
    return new HttpResponse(null, { status: 401 })
  }),
  http.get('https://api.example.com/server-error', () => {
    return new HttpResponse(null, { status: 500 })
  })
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('node: http-get', () => {
  it('should fetch and parse JSON successfully', async () => {
    const config = { url: 'https://api.example.com/ok', followRedirects: true, validateStatus: true, authMethod: 'none' as any, timeoutMs: 5000 }
    const result = await execute(config, {})
    
    expect(result.success).toBe(true)
    expect(result.data.status).toBe(200)
    expect(result.data.body.item).toBe('test')
  })

  it('should format URL using handlebars', async () => {
    const config = { url: 'https://api.example.com/{{input.path}}', followRedirects: true, validateStatus: true, authMethod: 'none' as any, timeoutMs: 5000 }
    
    server.use(
      http.get('https://api.example.com/dynamic', () => {
        return HttpResponse.json({ ok: 'dynamic-path' })
      })
    )
    
    const result = await execute(config, { path: 'dynamic' })
    expect(result.data.body.ok).toBe('dynamic-path')
  })

  it('should block SSRF requests to localhost', async () => {
    const config = { url: 'http://localhost:3000/secret', followRedirects: true, validateStatus: true, authMethod: 'none' as any, timeoutMs: 5000 }
    await expect(execute(config, {})).rejects.toThrow(/SSRF blocked/)
  })

  it('should throw AUTH_EXPIRED on 401', async () => {
    const config = { url: 'https://api.example.com/auth-fail', followRedirects: true, validateStatus: true, authMethod: 'none' as any, timeoutMs: 5000 }
    await expect(execute(config, {})).rejects.toMatchObject({ code: 'AUTH_EXPIRED' })
  })

  it('should throw HTTP_ERROR on 500 when validateStatus=true', async () => {
    const config = { url: 'https://api.example.com/server-error', followRedirects: true, validateStatus: true, authMethod: 'none' as any, timeoutMs: 5000 }
    await expect(execute(config, {})).rejects.toMatchObject({ code: 'HTTP_ERROR' })
  })

  it('should NOT throw on 500 when validateStatus=false', async () => {
    const config = { url: 'https://api.example.com/server-error', followRedirects: true, validateStatus: false, authMethod: 'none' as any, timeoutMs: 5000 }
    const result = await execute(config, {})
    expect(result.success).toBe(true)
    expect(result.data.status).toBe(500)
  })
})
