import { z } from 'zod'

export interface NodeMeta {
  id: string
  name: string
  description: string
  category: string
  version: string
  tags: string[]
  requiresCredential: boolean
  credentialCapability?: string
}

export interface NodeOutput<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
  }
  metadata: {
    durationMs: number
    [key: string]: any
  }
}

export class NodeExecutionError extends Error {
  constructor(public code: string, message: string) {
    super(message)
    this.name = 'NodeExecutionError'
  }
}

export class NodeCredentialError extends NodeExecutionError {
  constructor(message = 'Missing required credential') {
    super('MISSING_CREDENTIAL', message)
    this.name = 'NodeCredentialError'
  }
}

export class NodeValidationError extends NodeExecutionError {
  constructor(message: string) {
    super('VALIDATION_ERROR', message)
    this.name = 'NodeValidationError'
  }
}

export class NodeTimeoutError extends NodeExecutionError {
  constructor(message = 'Execution timed out') {
    super('TIMEOUT_ERROR', message)
    this.name = 'NodeTimeoutError'
  }
}

export type ExecuteFunction<Config, Input, Credentials> = (
  config: Config,
  input: Input,
  credentials?: Credentials
) => Promise<NodeOutput>
