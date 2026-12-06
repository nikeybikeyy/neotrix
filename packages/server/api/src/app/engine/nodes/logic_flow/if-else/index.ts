import { NodeExecutionError, NodeOutput } from '../../base-types'
import { z } from 'zod'
import { configSchema } from './schema'
import ivm from 'isolated-vm'

type Config = z.infer<typeof configSchema>

export async function execute(config: Config, input: any): Promise<NodeOutput> {
  const start = Date.now()
  
  try {
    const isolate = new ivm.Isolate({ memoryLimit: 8 }) // 8MB sandbox limit
    const context = isolate.createContextSync()
    const jail = context.global
    jail.setSync('global', jail.derefInto())
    jail.setSync('input', new ivm.ExternalCopy(input).copyInto())

    const script = isolate.compileScriptSync(`
      try {
        const result = (${config.condition});
        // Coerce into a strict boolean
        !!result;
      } catch(e) {
        throw new Error(e.message);
      }
    `)
    
    // Evaluate with strong timeouts (1 second max execution time for simple condition)
    const result = script.runSync(context, { timeout: 1000 })
    isolate.dispose()

    return {
      success: true,
      data: { result, data: input },
      metadata: { durationMs: Date.now() - start }
    }
  } catch (err: any) {
    if (err.message === 'Script execution timed out.') {
      throw new NodeExecutionError('TIMEOUT', 'Evaluation script max timeout exceeded in sandbox.')
    }
    throw new NodeExecutionError('EVAL_ERROR', err.message || 'Error occurred evaluating script')
  }
}
