import { CodeModule, CodeSandbox } from '../../core/code/code-sandbox-common'
import { z } from 'zod'
import type * as ivmType from 'isolated-vm'

const ONE_HUNDRED_TWENTY_EIGHT_MEGABYTES = 128
const HARD_EXECUTION_TIMEOUT_MS = 10000

let ivmCache: typeof ivmType | undefined
const getIvm = () => {
    if (!ivmCache) {
        ivmCache = require('isolated-vm') as typeof ivmType
    }
    return ivmCache
}

const InitContextParamsSchema = z.discriminatedUnion('type', [
    z.object({
        type: z.literal('code_module'),
        isolate: z.any(),
        codeContext: z.object({
            inputs: z.record(z.string(), z.unknown())
        }).strict()
    }).strict(),
    z.object({
        type: z.literal('script'),
        isolate: z.any(),
        codeContext: z.record(z.string(), z.unknown())
    }).strict()
])

type InitContextParams = z.infer<typeof InitContextParamsSchema>

const ExecuteIsolateParamsSchema = z.object({
    isolate: z.any(),
    isolateContext: z.any(),
    code: z.string()
}).strict()

type ExecuteIsolateParams = z.infer<typeof ExecuteIsolateParamsSchema>

export const v8IsolateCodeSandbox: CodeSandbox = {
    async runCodeModule({ codeModule, inputs }) {
        const ivm = getIvm()
        const isolate = new ivm.Isolate({ memoryLimit: ONE_HUNDRED_TWENTY_EIGHT_MEGABYTES })

        try {
            const isolateContext = await initIsolateContext({
                type: 'code_module',
                isolate,
                codeContext: {
                    inputs,
                },
            })

            const serializedCodeModule = serializeCodeModule(codeModule)

            return await executeIsolate({
                isolate,
                isolateContext,
                code: serializedCodeModule,
            })
        }
        finally {
            isolate.dispose()
        }
    },

    async runScript({ script, scriptContext, functions }) {
        const ivm = getIvm()
        const isolate = new ivm.Isolate({ memoryLimit: ONE_HUNDRED_TWENTY_EIGHT_MEGABYTES })

        try {
            const isolateContext = await initIsolateContext({
                type: 'script',
                isolate,
                codeContext: JSON.parse(JSON.stringify(scriptContext)),
            })

            const serializedFunctions = Object.entries(functions).map(([key, value]) => `const ${key} = ${value.toString()};`).join('\n')
            const scriptWithFunctions = `${serializedFunctions}\n${script}`

            return await executeIsolate({
                isolate,
                isolateContext,
                code: scriptWithFunctions,
            })
        }
        finally {
            isolate.dispose()
        }
    },
}

const initIsolateContext = async (params: InitContextParams): Promise<ivmType.Context> => {
    const validated = InitContextParamsSchema.parse(params)

    const isolateContext = await validated.isolate.createContext()
    const ivm = getIvm()
    for (const [key, value] of Object.entries(validated.codeContext)) {
        await isolateContext.global.set(key, new ivm.ExternalCopy(value).copyInto())
    }

    return isolateContext
}

const executeIsolate = async (params: ExecuteIsolateParams): Promise<unknown> => {
    const validated = ExecuteIsolateParamsSchema.parse(params)
    const isolateScript = await validated.isolate.compileScript(validated.code)

    const outRef = await isolateScript.run(validated.isolateContext, {
        reference: true,
        promise: true,
        timeout: HARD_EXECUTION_TIMEOUT_MS,
    }) as ivmType.Reference<unknown>

    return outRef.copy()
}

const serializeCodeModule = (codeModule: CodeModule): string => {
    const serializedCodeFunction = Object.entries(codeModule)
        .reduce((acc, [key, value]) => 
            acc + `const ${key} = ${typeof value === 'function' ? value.toString() : ''};`, 
        '')

    return serializedCodeFunction.replace(/\(0, exports\.(\w+)\)/g, '$1') + 'code(inputs);'
}
