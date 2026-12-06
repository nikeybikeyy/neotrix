import { FastifyInstance } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { initializeDatabase } from '../../../../src/app/database'
import { databaseConnection } from '../../../../src/app/database/database-connection'
import { setupServer } from '../../../../src/app/server'
import {
    createMockSignInRequest,
    createMockSignUpRequest,
} from '../../../helpers/mocks/authn'

let app: FastifyInstance | null = null

beforeAll(async () => {
    await initializeDatabase({ runMigrations: false })
    app = await setupServer()
})

beforeEach(async () => {
    await databaseConnection().getRepository('flag').createQueryBuilder().delete().execute()
    await databaseConnection().getRepository('project').createQueryBuilder().delete().execute()
    await databaseConnection().getRepository('platform').createQueryBuilder().delete().execute()
    await databaseConnection().getRepository('user').createQueryBuilder().delete().execute()
})

afterAll(async () => {
    await databaseConnection().destroy()
    await app?.close()
})

describe('Authentication API', () => {
    describe('Sign up Endpoint', () => {
        it('Adds new user', async () => {
            const mockSignUpRequest = createMockSignUpRequest()

            const response = await app?.inject({
                method: 'POST',
                url: '/v1/authentication/sign-up',
                body: mockSignUpRequest,
            })

            const responseBody = response?.json()

            expect(response?.statusCode).toBe(StatusCodes.CREATED)
            expect(responseBody?.id).toHaveLength(21)
            expect(responseBody?.created).toBeDefined()
            expect(responseBody?.updated).toBeDefined()
            expect(responseBody?.verified).toBe(true)
            expect(responseBody?.email).toBe(mockSignUpRequest.email.toLocaleLowerCase().trim())
            expect(responseBody?.firstName).toBe(mockSignUpRequest.firstName)
            expect(responseBody?.lastName).toBe(mockSignUpRequest.lastName)
            expect(responseBody?.trackEvents).toBe(mockSignUpRequest.trackEvents)
            expect(responseBody?.newsLetter).toBe(mockSignUpRequest.newsLetter)
            expect(responseBody?.status).toBe('ACTIVE')
            expect(responseBody?.platformId).toBeDefined()
            expect(responseBody?.externalId).toBe(null)
            expect(responseBody?.projectId).toHaveLength(21)
            expect(responseBody?.token).toBeDefined()
        })

        it('Creates new project for user', async () => {
            const mockSignUpRequest = createMockSignUpRequest()

            const response = await app?.inject({
                method: 'POST',
                url: '/v1/authentication/sign-up',
                body: mockSignUpRequest,
            })

            const responseBody = response?.json()
            expect(response?.statusCode).toBe(StatusCodes.CREATED)

            const project = await databaseConnection()
                .getRepository('project')
                .findOneBy({
                    id: responseBody.projectId,
                })

            expect(project?.ownerId).toBe(responseBody.id)
            expect(project?.displayName).toBeDefined()
            expect(project?.platformId).toBeDefined()
        })
    })

    describe('Sign in Endpoint', () => {
        it('Logs in existing users', async () => {
            const mockSignUpRequest = createMockSignUpRequest()

            const signUpResponse = await app?.inject({
                method: 'POST',
                url: '/v1/authentication/sign-up',
                body: mockSignUpRequest,
            })

            const signUpBody = signUpResponse?.json()

            const mockSignInRequest = createMockSignInRequest({
                email: mockSignUpRequest.email,
                password: mockSignUpRequest.password,
            })

            const response = await app?.inject({
                method: 'POST',
                url: '/v1/authentication/sign-in',
                body: mockSignInRequest,
            })

            const responseBody = response?.json()

            expect(response?.statusCode).toBe(StatusCodes.OK)
            expect(responseBody?.id).toBe(signUpBody.id)
            expect(responseBody?.email).toBe(mockSignUpRequest.email.toLowerCase().trim())
            expect(responseBody?.firstName).toBe(mockSignUpRequest.firstName)
            expect(responseBody?.lastName).toBe(mockSignUpRequest.lastName)
            expect(responseBody?.trackEvents).toBe(mockSignUpRequest.trackEvents)
            expect(responseBody?.newsLetter).toBe(mockSignUpRequest.newsLetter)
            expect(responseBody?.password).toBeUndefined()
            expect(responseBody?.status).toBe('ACTIVE')
            expect(responseBody?.verified).toBe(true)
            expect(responseBody?.platformId).toBe(signUpBody.platformId)
            expect(responseBody?.externalId).toBe(null)
            expect(responseBody?.projectId).toBe(signUpBody.projectId)
            expect(responseBody?.token).toBeDefined()
        })

        it('Fails if password doesn\'t match', async () => {
            const mockSignUpRequest = createMockSignUpRequest()

            await app?.inject({
                method: 'POST',
                url: '/v1/authentication/sign-up',
                body: mockSignUpRequest,
            })

            const mockSignInRequest = createMockSignInRequest({
                email: mockSignUpRequest.email,
                password: 'wrong password',
            })

            const response = await app?.inject({
                method: 'POST',
                url: '/v1/authentication/sign-in',
                body: mockSignInRequest,
            })

            expect(response?.statusCode).toBe(StatusCodes.UNAUTHORIZED)
            const responseBody = response?.json()
            expect(responseBody?.code).toBe('INVALID_CREDENTIALS')
        })
    })

    describe('CSRF Protection', () => {
        it('Returns rate limit headers on sign-up requests', async () => {
            const res = await app?.inject({
                method: 'POST',
                url: '/v1/authentication/sign-up',
                body: createMockSignUpRequest(),
            })
            expect(res?.statusCode).toBe(StatusCodes.CREATED)
            expect(res?.headers?.['x-ratelimit-limit']).toBeDefined()
            expect(res?.headers?.['x-ratelimit-remaining']).toBeDefined()
        })
    })

    describe('CSRF Protection', () => {
        const mockSignUpRequest = createMockSignUpRequest()

        it('Allows POST with cookie and valid Origin header', async () => {
            const response = await app?.inject({
                method: 'POST',
                url: '/v1/authentication/sign-up',
                headers: {
                    Origin: 'http://localhost:4200',
                    Cookie: 'access_token=test-token',
                },
                body: mockSignUpRequest,
            })

            expect(response?.statusCode).not.toBe(StatusCodes.FORBIDDEN)
        })

        it('Blocks POST with cookie and disallowed Origin', async () => {
            const response = await app?.inject({
                method: 'POST',
                url: '/v1/authentication/sign-up',
                headers: {
                    Origin: 'https://evil.com',
                    Cookie: 'access_token=test-token',
                },
                body: mockSignUpRequest,
            })

            expect(response?.statusCode).toBe(StatusCodes.FORBIDDEN)
            const responseBody = response?.json()
            expect(responseBody?.status).toBe('FAIL')
        })

        it('Allows GET request with cookie and disallowed Origin', async () => {
            const response = await app?.inject({
                method: 'GET',
                url: '/v1/authentication/sign-up',
                headers: {
                    Origin: 'https://evil.com',
                    Cookie: 'access_token=test-token',
                },
            })

            expect(response?.statusCode).not.toBe(StatusCodes.FORBIDDEN)
        })

        it('Allows POST without cookie regardless of Origin', async () => {
            const response = await app?.inject({
                method: 'POST',
                url: '/v1/authentication/sign-up',
                headers: {
                    Origin: 'https://evil.com',
                },
                body: mockSignUpRequest,
            })

            expect(response?.statusCode).not.toBe(StatusCodes.FORBIDDEN)
        })
    })
})
