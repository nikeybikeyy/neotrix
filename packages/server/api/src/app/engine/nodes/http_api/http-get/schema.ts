import { z } from 'zod'

export const configSchema = z.object({
  url: z.string().url('Must be a valid URL. e.g. https://api.example.com/users').describe('The URL to send the GET request to. Supports {{input.field}} templating.'),
  headers: z.record(z.string(), z.string()).optional().describe('Custom headers to include in the request.'),
  queryParams: z.record(z.string(), z.string()).optional().describe('Query parameters added to the URL.'),
  authMethod: z.enum(['none', 'bearer', 'basic', 'api-key']).default('none').describe('Authentication method. Bearer and Basic map to standard Authorization headers.'),
  timeoutMs: z.number().min(100).max(120000).default(30000).describe('Timeout for the request in milliseconds.'),
  followRedirects: z.boolean().default(true).describe('Automatically follow HTTP 3xx redirects.'),
  validateStatus: z.boolean().default(true).describe('If true, HTTP non-2xx status codes throw an error.'),
})

export const inputSchema = z.any().describe('Incoming data context. Fields can be accessed in the URL using Handlebars `{{input.field}}`.')

export const outputSchema = z.object({
  status: z.number().describe('HTTP status code'),
  headers: z.record(z.string(), z.string()).describe('Response headers'),
  body: z.any().describe('Response body (auto-parsed JSON if applicable)'),
  ok: z.boolean().describe('True if status is 2xx'),
  responseTimeMs: z.number().describe('Duration of the request'),
})
