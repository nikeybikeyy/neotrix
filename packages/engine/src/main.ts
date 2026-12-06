// eslint-disable-next-line @typescript-eslint/no-var-requires
const Module = require('module')
const path = require('path')
const distBase = path.join(process.cwd(), 'packages')
const ntAliases: Record<string, string> = {
    '@neotrix/pieces-framework': path.join(distBase, 'pieces/community/framework/src/index.js'),
    '@neotrix/pieces-common': path.join(distBase, 'pieces/community/common/src/index.js'),
    '@neotrix/shared': path.join(distBase, 'shared/src/index.js'),
    '@neotrix/ee-shared': path.join(distBase, 'ee/shared/src/index.js'),
}

const originalResolveFilename = Module._resolveFilename
Module._resolveFilename = function (request: string, parent: any, isMain: boolean, options: any) {
    if (request.startsWith('@neotrix/')) {
        const alias = ntAliases[request]
        if (alias) {
            return alias
        }
    }
    return originalResolveFilename.apply(this, arguments)
}

import { isNil } from '@neotrix/shared'
import { workerSocket } from './lib/worker-socket'

const WORKER_ID = process.env.WORKER_ID
process.title = `engine-${WORKER_ID}`

if (!isNil(WORKER_ID)) {
    workerSocket.init()
}

process.on('uncaughtException', (error) => {
    void workerSocket.sendError(error).catch().finally(() => {
        process.exit(3)
    })
})

process.on('unhandledRejection', (reason) => {
    void workerSocket.sendError(reason).catch().finally(() => {
        process.exit(4)
    })
})
