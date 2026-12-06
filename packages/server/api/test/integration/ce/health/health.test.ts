import { FastifyInstance } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { initializeDatabase } from '../../../../src/app/database'
import { databaseConnection } from '../../../../src/app/database/database-connection'
import { setupServer } from '../../../../src/app/server'

let app: FastifyInstance | null = null

beforeAll(async () => {
    await initializeDatabase({ runMigrations: false })
    app = await setupServer()
})

afterAll(async () => {
    await databaseConnection().destroy()
    await app?.close()
})

describe('Health API', () => {
    describe('GET /v1/health', () => {
        it('Returns healthy status when DB and Redis are reachable', async () => {
            const response = await app?.inject({
                method: 'GET',
                url: '/v1/health',
            })

            const responseBody = response?.json()
            expect(response?.statusCode).toBe(StatusCodes.OK)
            expect(responseBody?.status).toBe('Healthy')
            expect(responseBody?.checks?.worker).toBe(true)
            expect(responseBody?.checks?.database).toBe(true)
            expect(responseBody?.checks?.redis).toBe(true)
        })
    })

    describe('POST /v1/health/client-error', () => {
        it('Logs client error and returns OK', async () => {
            const response = await app?.inject({
                method: 'POST',
                url: '/v1/health/client-error',
                body: {
                    error: {
                        message: 'Test error',
                        name: 'TypeError',
                        stack: 'at foo (bar.ts:1:2)',
                    },
                    componentStack: 'at Component (Component.tsx:5:6)',
                    url: 'http://localhost:4200/dashboard',
                    userAgent: 'Mozilla/5.0',
                },
            })

            expect(response?.statusCode).toBe(StatusCodes.OK)
            expect(response?.json()?.status).toBe('logged')
        })

        it('Accepts client error without optional fields', async () => {
            const response = await app?.inject({
                method: 'POST',
                url: '/v1/health/client-error',
                body: {},
            })

            expect(response?.statusCode).toBe(StatusCodes.OK)
            expect(response?.json()?.status).toBe('logged')
        })
    })
})
