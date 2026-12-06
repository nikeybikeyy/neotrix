import { z } from 'zod'

export const configSchema = z.object({
  durationMs: z.number().min(100).max(3600000).describe('Duration to pause the workflow in milliseconds (100ms up to 1 hour).'),
})

export const inputSchema = z.any().describe('Incoming data passed through unchanged.')

export const outputSchema = z.object({
  delayedMs: z.number().describe('Actual duration slept in ms.'),
})
