import { EngineGenericError, ExecutionMode, isNil } from '@neotrix/shared'
import { CodeSandbox } from '../../core/code/code-sandbox-common'
export const EXECUTION_MODE = (process.env.NT_EXECUTION_MODE as ExecutionMode)

const loadNoOpCodeSandbox = async (): Promise<CodeSandbox> => {
    throw new EngineGenericError('SecurityError', 'UNSANDBOXED mode has been permanently deprecated due to RCE risks. Please use SANDBOX_CODE_ONLY.');
}

const loadV8IsolateSandbox = async (): Promise<CodeSandbox> => {
    const v8IsolateCodeSandboxModule = await import('./v8-isolate-code-sandbox')
    return v8IsolateCodeSandboxModule.v8IsolateCodeSandbox
}

const loadCodeSandbox = async (): Promise<CodeSandbox> => {
    const loaders = {
        [ExecutionMode.UNSANDBOXED]: loadNoOpCodeSandbox,
        [ExecutionMode.SANDBOX_PROCESS]: loadNoOpCodeSandbox,
        [ExecutionMode.SANDBOX_CODE_ONLY]: loadV8IsolateSandbox,
        [ExecutionMode.SANDBOX_CODE_AND_PROCESS]: loadV8IsolateSandbox,
    }

    if (isNil(EXECUTION_MODE)) {
        console.warn('⚠️ NT_EXECUTION_MODE environment variable is not set. Defaulting to strict SANDBOX_CODE_ONLY via isolated-vm.');
        return loadV8IsolateSandbox();
    }
    
    const loader = loaders[EXECUTION_MODE]
    return loader()
}

let instance: CodeSandbox | null = null

export const initCodeSandbox = async (): Promise<CodeSandbox> => {
    if (instance === null) {
        instance = await loadCodeSandbox()
    }

    return instance
}
