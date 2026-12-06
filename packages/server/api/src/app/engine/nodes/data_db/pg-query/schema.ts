import { z } from 'zod'

export const configSchema = z.object({
  query: z.string().min(1).describe('The exact SQL query to execute. Supports Handlebars variables like {{input.uid}}'),
  timeoutMs: z.number().min(500).max(60000).default(10000).describe('Statement execution timeout (ms)'),
})

export const inputSchema = z.any().describe('Incoming data used for query templating.')

export const outputSchema = z.object({
  rows: z.array(z.record(z.string(), z.any())).describe('The returned rows from the query execution'),
  rowCount: z.number().describe('Number of rows affected or returned'),
})
