import { NodeOutput } from '../../base-types'
import { z } from 'zod'
import { configSchema } from './schema'

type Config = z.infer<typeof configSchema>

export async function execute(config: Config, input: any): Promise<NodeOutput> {
  const start = Date.now()
  const duration = Math.max(0, Math.min(3600000, config.durationMs || 1000))
  
  await new Promise(resolve => setTimeout(resolve, duration))

  return {
    success: true,
    data: {
      ...input,
      metadata: { delayedMs: duration }
    },
    metadata: { durationMs: Date.now() - start }
  }
}
