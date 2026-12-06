import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import fp from 'fastify-plugin'

const ALLOWED_ORIGINS = (() => {
    const raw = process.env.NT_FRONTEND_URL || 'http://localhost:4200'
    const origins = [raw]
    try {
        const parsed = new URL(raw)
        origins.push(parsed.origin)
    } catch {
    }
    return origins
})()

function isAllowedOrigin(origin: string): boolean {
    return ALLOWED_ORIGINS.some(allowed =>
        origin === allowed || origin.startsWith(allowed.endsWith('/') ? allowed : allowed + '/'),
    )
}

export const csrfProtectionPlugin = fp(async (app: FastifyInstance) => {
    app.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
        const method = request.method
        if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
            return
        }

        const hasCookie = request.headers.cookie &&
            (request.headers.cookie.includes('access_token') || request.headers.cookie.includes('refresh_token'))

        if (!hasCookie) {
            return
        }

        const origin = request.headers.origin as string | undefined
        const referer = request.headers.referer as string | undefined
        const source = origin || referer

        if (!source) {
            return
        }

        if (!isAllowedOrigin(source)) {
            request.log.warn({ source, allowedOrigins: ALLOWED_ORIGINS }, '[CSRF] Blocked request from disallowed origin')
            reply.status(403).send({
                status: 'FAIL',
                message: 'Forbidden',
            })
        }
    })
})
