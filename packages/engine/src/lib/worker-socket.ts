import { inspect } from 'util'
import {
    emitWithAck,
    EngineGenericError,
    EngineOperation,
    EngineOperationType,
    EngineResponse,
    EngineResponseStatus,
    EngineSocketEvent,
    EngineStderr,
    EngineStdout,
    ERROR_MESSAGES_TO_REDACT,
    isNil,
} from '@neotrix/shared'
import { io, type Socket } from 'socket.io-client'
import { execute } from './operations'
import { utils } from './utils'
import pino from 'pino'

export const workerLogger = pino({ name: `worker-${process.env.WORKER_ID || 'unknown'}` })

const WORKER_ID = process.env.WORKER_ID
const WS_URL = 'ws://127.0.0.1:12345'

let socket: Socket | undefined

async function executeFromSocket(operation: EngineOperation, operationType: EngineOperationType): Promise<void> {
    const result = await execute(operationType, operation)
    const resultParsed = JSON.parse(JSON.stringify(result))
    await workerSocket.sendToWorkerWithAck(EngineSocketEvent.ENGINE_RESPONSE, resultParsed)
}

export const workerSocket = {
    init: (): void => {
        if (isNil(WORKER_ID)) {
            throw new EngineGenericError('WorkerIdNotSetError', 'WORKER_ID environment variable is not set')
        }

        socket = io(WS_URL, {
            path: '/worker/ws',
            auth: {
                workerId: WORKER_ID,
            },
            autoConnect: true,
            reconnection: true,
        })

        socket.on(EngineSocketEvent.ENGINE_OPERATION, async (data: { operation: EngineOperation, operationType: EngineOperationType }) => {
            const { error: resultError } = await utils.tryCatchAndThrowOnEngineError(() =>
                executeFromSocket(data.operation, data.operationType),
            )

            if (resultError) {
                const engineError: EngineResponse = {
                    response: undefined,
                    status: EngineResponseStatus.INTERNAL_ERROR,
                    error: utils.formatExecutionError(resultError),
                }
                workerLogger.error(utils.formatExecutionError(resultError))
                await workerSocket.sendToWorkerWithAck(EngineSocketEvent.ENGINE_RESPONSE, engineError)
            }
        })


    },

    sendToWorkerWithAck: async (
        type: EngineSocketEvent,
        data: unknown,
    ): Promise<void> => {
        await emitWithAck(socket, type, data, {
            timeoutMs: 4000,
            retries: 4,
            retryDelayMs: 1000,
        })
    },

    sendError: async (error: unknown): Promise<void> => {
        const engineStderr: EngineStderr = {
            message: inspect(error),
        }
        await emitWithAck(socket, EngineSocketEvent.ENGINE_STDERR, engineStderr, {
            timeoutMs: 3000,
            retries: 4,
            retryDelayMs: 1000,
        })
    },
}

