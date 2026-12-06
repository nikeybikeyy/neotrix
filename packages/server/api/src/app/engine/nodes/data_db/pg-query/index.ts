import { NodeExecutionError, NodeCredentialError, NodeOutput } from '../../base-types'
import { z } from 'zod'
import { configSchema } from './schema'
import Handlebars from 'handlebars'

type Config = z.infer<typeof configSchema>

export async function execute(config: Config, input: any, credentials?: any): Promise<NodeOutput> {
  if (!credentials || !credentials.connectionString) {
    throw new NodeCredentialError('Missing required PostgreSQL connectionString credential.')
  }

  const start = Date.now()
  let client: any
  
  try {
    // Dynamically require pg so it is only loaded during db nodes
    const { Client } = await import('pg')
    
    client = new Client({
      connectionString: credentials.connectionString,
      statement_timeout: config.timeoutMs || 10000,
      query_timeout: config.timeoutMs || 10000,
    })
    
    // Process templating safely
    const queryTemplate = Handlebars.compile(config.query)
    const sqlText = queryTemplate({ input })

    await client.connect()
    const res = await client.query(sqlText)
    
    return {
      success: true,
      data: {
        rows: res.rows || [],
        rowCount: res.rowCount || 0,
      },
      metadata: { durationMs: Date.now() - start }
    }
  } catch (err: any) {
    throw new NodeExecutionError('DB_ERROR', err.message || 'Error occurred executing postgres query')
  } finally {
    if (client) {
      await client.end().catch(() => {})
    }
  }
}
