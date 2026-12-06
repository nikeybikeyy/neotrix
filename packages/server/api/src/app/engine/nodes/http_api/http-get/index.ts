import { NodeExecutionError, NodeOutput } from '../../base-types'
import { z } from 'zod'
import { configSchema } from './schema'
import Handlebars from 'handlebars'

type Config = z.infer<typeof configSchema>

function validateExternalUrl(urlStr: string) {
  try {
    const url = new URL(urlStr)
    const hostname = url.hostname.toLowerCase()
    
    // Basic SSRF Prevents fetching internal IPs
    if (
      hostname === 'localhost' ||
      hostname.startsWith('127.') ||
      hostname.startsWith('10.') ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('169.254.') ||
      hostname.endsWith('.internal')
    ) {
      throw new Error('SSRF blocked: URL resolves to internal network')
    }
  } catch (err: any) {
    throw new NodeExecutionError('INVALID_URL', err.message || 'Malformed URL')
  }
}

export async function execute(config: Config, input: any, credentials?: any): Promise<NodeOutput> {
  const start = Date.now()
  
  try {
    // 1. Template URL
    const urlTemplate = Handlebars.compile(config.url)
    const finalUrl = urlTemplate({ input })
    
    validateExternalUrl(finalUrl)

    // 2. Build Query Params
    const urlObj = new URL(finalUrl)
    if (config.queryParams) {
      for (const [key, val] of Object.entries(config.queryParams)) {
        urlObj.searchParams.append(key, Handlebars.compile(val)({ input }))
      }
    }

    // 3. Setup Headers
    const headers: Record<string, string> = { ...config.headers }
    if (config.authMethod === 'bearer' && credentials?.accessToken) {
      headers['Authorization'] = `Bearer ${credentials.accessToken}`
    } else if (config.authMethod === 'basic' && credentials?.username && credentials?.password) {
      const b64 = Buffer.from(`${credentials.username}:${credentials.password}`).toString('base64')
      headers['Authorization'] = `Basic ${b64}`
    } else if (config.authMethod === 'api-key' && credentials?.apiKey) {
      // Very basic standard; usually API keys are custom headers, but we'll adapt.
      headers['x-api-key'] = credentials.apiKey
    }

    // 4. Fetch
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), config.timeoutMs || 30000)

    const response = await fetch(urlObj.toString(), {
      method: 'GET',
      headers,
      signal: controller.signal,
      redirect: config.followRedirects ? 'follow' : 'manual'
    })
    clearTimeout(timeoutId)

    // Handle standard rate limits / unauth
    if (response.status === 401) throw new NodeExecutionError('AUTH_EXPIRED', 'External API returned 401 Unauthorized')
    if (response.status === 429) throw new NodeExecutionError('RATE_LIMITED', 'External API returned 429 Too Many Requests')
    if (config.validateStatus && !response.ok) {
      throw new NodeExecutionError('HTTP_ERROR', `HTTP Status ${response.status}: ${response.statusText}`)
    }

    // Extract body, trying JSON first
    let bodyData: any
    const contentType = response.headers.get('content-type') || ''
    try {
      if (contentType.includes('application/json')) {
        bodyData = await response.json()
      } else {
        bodyData = await response.text()
      }
    } catch {
      bodyData = await response.text()
    }

    // Flatten headers
    const resHeaders: Record<string, string> = {}
    response.headers.forEach((val, key) => resHeaders[key] = val)

    return {
      success: true,
      data: {
        status: response.status,
        headers: resHeaders,
        body: bodyData,
        ok: response.ok,
        responseTimeMs: Date.now() - start
      },
      metadata: { durationMs: Date.now() - start }
    }
  } catch (err: any) {
    if (err.name === 'AbortError') {
      throw new NodeExecutionError('TIMEOUT', 'The HTTP Request timed out')
    }
    if (err instanceof NodeExecutionError) throw err

    throw new NodeExecutionError('FETCH_FAILED', err.message || 'Unknown network error')
  }
}
