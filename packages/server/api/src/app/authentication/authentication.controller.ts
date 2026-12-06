import { ApplicationEventName, OtpType, ResetPasswordRequestBody } from '@neotrix/ee-shared'
import { AppSystemProp, networkUtils, securityAccess } from '@neotrix/server-shared'
import { StatusCodes } from 'http-status-codes'
import {
    assertNotNullOrUndefined,
    PrincipalType,
    SignInRequest,
    SignUpRequest,
    SwitchPlatformRequest,
    UserIdentityProvider,
} from '@neotrix/shared'
import { Type } from '@sinclair/typebox'
import { RateLimitOptions } from '@fastify/rate-limit'
import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { eventsHooks } from '../helper/application-events'
import { system } from '../helper/system/system'
import { platformUtils } from '../platform/platform.utils'
import { userService } from '../user/user-service'
import { authenticationService } from './authentication.service'
import { otpService } from '../ee/authentication/otp/otp-service'
import { enterpriseLocalAuthnService } from '../ee/authentication/enterprise-local-authn/enterprise-local-authn-service'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { prisma } from '../../../../src/lib/prisma'
import { signAccessToken, signRefreshToken, verifyAccessToken, getAuthCookies, getClearAuthCookies, getRemainingTtl, rotateRefreshToken, signMfaPendingToken, signOAuthState, verifyOAuthState } from '../../../../src/lib/auth'
import { redis } from '../../../../src/lib/redis'
import { withAnyAuth } from '../../../../src/lib/withAuth'

export const authenticationController: FastifyPluginAsyncTypebox = async (
    app,
) => {
    app.post('/sign-up', SignUpRequestOptions, async (request, reply) => {
        request.log.info({ email: request.body.email }, '[authenticationController] sign-up request received')
        const signUpResponse = await authenticationService(request.log).signUp({
            email: request.body.email,
            password: request.body.password,
            firstName: request.body.firstName,
            lastName: request.body.lastName,
            trackEvents: request.body.trackEvents,
            newsLetter: request.body.newsLetter,
            provider: UserIdentityProvider.EMAIL,
            platformId: null,
        })

        eventsHooks.get(request.log).sendUserEvent({
            platformId: signUpResponse.platformId!,
            userId: signUpResponse.id,
            projectId: signUpResponse.projectId,
            ip: networkUtils.extractClientRealIp(request, system.get(AppSystemProp.CLIENT_REAL_IP_HEADER)),
        }, {
            action: ApplicationEventName.USER_SIGNED_UP,
            data: {
                source: 'credentials',
            },
        })

        return reply.status(StatusCodes.CREATED).send(signUpResponse)
    })

    app.post('/sign-in', SignInRequestOptions, async (request) => {

        const predefinedPlatformId = await platformUtils.getPlatformIdForRequest(request)
        const response = await authenticationService(request.log).signInWithPassword({
            email: request.body.email,
            password: request.body.password,
            predefinedPlatformId,
        })

        const responsePlatformId = response.platformId
        assertNotNullOrUndefined(responsePlatformId, 'Platform ID is required')
        eventsHooks.get(request.log).sendUserEvent({
            platformId: responsePlatformId,
            userId: response.id,
            projectId: response.projectId,
            ip: networkUtils.extractClientRealIp(request, system.get(AppSystemProp.CLIENT_REAL_IP_HEADER)),
        }, {
            action: ApplicationEventName.USER_SIGNED_IN,
            data: {},
        })

        return response
    })

    app.post('/switch-platform', SwitchPlatformRequestOptions, async (request) => {
        const user = await userService.getOneOrFail({ id: request.principal.id })
        return authenticationService(request.log).switchPlatform({
            identityId: user.identityId,
            platformId: request.body.platformId,
        })
    })

    // ── Forgot / Reset Password ──────────────────────────

    app.post('/forgot-password', ForgotPasswordRequestOptions, async (request, reply) => {
        const platformId = await platformUtils.getPlatformIdForRequest(request)
        await otpService(request.log).createAndSend({
            platformId,
            email: request.body.email,
            type: OtpType.PASSWORD_RESET,
        })
        // Always return 204 to avoid revealing whether the email exists
        return reply.status(StatusCodes.NO_CONTENT).send()
    })

    app.post('/reset-password', ResetPasswordRequestOptions, async (request, reply) => {
        await enterpriseLocalAuthnService(request.log).resetPassword(request.body)
        return reply.status(StatusCodes.NO_CONTENT).send()
    })

    // ── Phase 3: Identity OS Direct Routes ──────────────────────────

    const registerSchema = z.object({
      name:     z.string().min(2, 'Name must be at least 2 characters').max(100),
      email:    z.string().email('Please enter a valid email address'),
      password: z.string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number'),
    })

    app.post('/api/auth/register', { config: { rateLimit: rateLimitOptions, security: securityAccess.public() } }, async (req, reply) => {
      const parsed = registerSchema.safeParse(req.body)
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: 'Validation failed',
          code: 'VALIDATION_ERROR',
          details: parsed.error.flatten().fieldErrors,
        })
      }

      const { name, email, password } = parsed.data
      const emailNormalized = email.toLowerCase().trim()

      const existing = await prisma.user.findUnique({
        where: { emailNormalized },
        select: { id: true },
      })

      if (existing) {
        return reply.status(409).send({
          success: false,
          error: 'An account with this email already exists',
          code: 'EMAIL_EXISTS',
        })
      }

      const passwordHash = await bcrypt.hash(password, 12)

      const freePlan = await prisma.plan.findUnique({ where: { name: 'free' } })
      if (!freePlan) {
        return reply.status(500).send({
          success: false,
          error: 'Service unavailable — please try again',
          code: 'SERVER_ERROR',
        })
      }

      const slug = name.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '') + '-' + Date.now().toString(36)

      const { user, workspace } = await prisma.$transaction(async (tx: any) => {
        const user = await tx.user.create({
          data: {
            email,
            emailNormalized,
            passwordHash,
            name,
            timezone: 'UTC',
            emailVerified: false,
            onboardingCompleted: false,
            planId: freePlan.id,
          },
        })

        const workspace = await tx.workspace.create({
          data: {
            name: `${name.split(' ')[0]}'s Workspace`,
            slug,
            ownerId: user.id,
          },
        })

        await tx.workspaceMember.create({
          data: {
            workspaceId: workspace.id,
            userId: user.id,
            role: 'OWNER',
          },
        })

        await tx.subscription.create({
          data: {
            workspaceId: workspace.id,
            planId: freePlan.id,
            status: 'ACTIVE',
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
        })

        return { user, workspace }
      })

      // Generate tokens
      const accessToken = signAccessToken({
        userId: user.id,
        workspaceId: workspace.id,
        role: 'OWNER',
        onboardingCompleted: false,
      })

      const { token: refreshToken } = await signRefreshToken(user.id)

      const cookies = getAuthCookies(accessToken, refreshToken)
      reply.header('Set-Cookie', cookies)

      return reply.status(200).send({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          workspaceId: workspace.id,
          onboardingCompleted: user.onboardingCompleted,
        },
      })
    })

    const loginSchema = z.object({
      email:    z.string().email('Please enter a valid email address'),
      password: z.string().min(1, 'Password is required'),
    })

    app.post('/api/auth/login', { config: { rateLimit: rateLimitOptions, security: securityAccess.public() } }, async (req, reply) => {
      const parsed = loginSchema.safeParse(req.body)
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: 'Validation failed',
          code: 'VALIDATION_ERROR',
          details: parsed.error.flatten().fieldErrors,
        })
      }

      const { email, password } = parsed.data
      const emailNormalized = email.toLowerCase().trim()

      const user = await prisma.user.findUnique({
        where: { emailNormalized },
        include: {
          workspaceMemberships: {
            take: 1,
            orderBy: { joinedAt: 'asc' },
          },
        },
      })

      if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
         return reply.status(401).send({
           success: false,
           error: 'Invalid email or password',
           code: 'INVALID_CREDENTIALS',
         })
      }

      const membership = user.workspaceMemberships[0]
      if (!membership) {
        return reply.status(403).send({
          success: false,
          error: 'No workspaces associated with this account',
          code: 'NO_WORKSPACE',
        })
      }

      const accessToken = signAccessToken({
        userId: user.id,
        workspaceId: membership.workspaceId,
        role: membership.role,
        onboardingCompleted: user.onboardingCompleted,
      })

      const { token: refreshToken } = await signRefreshToken(user.id)

      const cookies = getAuthCookies(accessToken, refreshToken)
      reply.header('Set-Cookie', cookies)

      return reply.status(200).send({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          workspaceId: membership.workspaceId,
          onboardingCompleted: user.onboardingCompleted,
        },
      })
    })

    app.post('/api/auth/logout', async (req, reply) => {
      const accessToken =
        (req as { cookies?: Record<string, string> }).cookies?.access_token ??
        req.headers.authorization?.replace('Bearer ', '')

      if (accessToken) {
        try {
          const payload = verifyAccessToken(accessToken)
          const ttl = getRemainingTtl(accessToken)
          if (ttl > 0 && payload.jti) {
            await redis.setex(`blocklist:${payload.jti}`, ttl, '1')
          }
        } catch (e) {
          req.log.warn({ err: e }, '[Logout] Token blocklist skipped (invalid/expired)')
        }
      }

      const cookies = getClearAuthCookies()
      reply.header('Set-Cookie', cookies)
      return reply.send({ success: true })
    })

    app.post('/api/auth/refresh', async (req, reply) => {
      const refreshToken = (req as { cookies?: Record<string, string> }).cookies?.refresh_token

      if (!refreshToken) {
        return reply.status(401).send({
          success: false, error: 'No refresh token', code: 'NO_REFRESH_TOKEN',
        })
      }

      const result = await rotateRefreshToken(refreshToken)

      if (!result) {
        const cookies = getClearAuthCookies()
        reply.header('Set-Cookie', cookies)
        return reply.status(401).send({
          success: false,
          error: 'Session expired — please sign in again',
          code: 'REFRESH_TOKEN_INVALID',
        })
      }

      const user = await prisma.user.findUnique({
        where: { id: result.userId, deletedAt: null },
        select: { id: true, onboardingCompleted: true },
      })

      if (!user) {
        return reply.status(401).send({ success: false, error: 'User not found', code: 'USER_NOT_FOUND' })
      }

      const membership = await prisma.workspaceMember.findFirst({
        where: { userId: user.id },
        orderBy: { joinedAt: 'asc' },
        select: { workspaceId: true, role: true },
      })

      if (!membership) {
        return reply.status(401).send({ success: false, error: 'No workspace found', code: 'NO_WORKSPACE' })
      }

      const accessToken = signAccessToken({
        userId: user.id,
        workspaceId: membership.workspaceId,
        role: membership.role,
        onboardingCompleted: user.onboardingCompleted,
      })

      const cookies = getAuthCookies(accessToken, result.newToken)
      reply.header('Set-Cookie', cookies)

      return reply.send({
        success: true,
        data: { accessToken },
      })
    })

    app.get('/api/auth/me', withAnyAuth(async (req: any, reply: any) => {
      const authReq = req 
      const user = await prisma.user.findUnique({
        where: { id: authReq.user.id },
        select: {
          id: true, name: true, email: true, avatarUrl: true,
          timezone: true, locale: true, onboardingCompleted: true,
          mfaEnabled: true, emailVerified: true, createdAt: true,
          workspaceMemberships: {
            where: { workspaceId: authReq.user.workspaceId },
            select: { role: true, workspace: { select: { id: true, name: true, slug: true, planId: true } } },
            take: 1,
          },
        },
      })

      if (!user) {
        return reply.status(404).send({ success: false, error: 'User not found' })
      }

      const membership = user.workspaceMemberships[0]

      return reply.send({
        success: true,
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            avatarUrl: user.avatarUrl,
            timezone: user.timezone,
            locale: user.locale,
            mfaEnabled: user.mfaEnabled,
            emailVerified: user.emailVerified,
            onboardingCompleted: user.onboardingCompleted,
            createdAt: user.createdAt,
          },
          workspace: membership ? {
            id: membership.workspace.id,
            name: membership.workspace.name,
            slug: membership.workspace.slug,
            role: membership.role,
            planId: membership.workspace.planId,
          } : null,
        },
      })
    }))

    app.get('/api/auth/google/url', async (req, reply) => {
      const returnTo = (req.query as { returnTo?: string }).returnTo ?? '/dashboard'
      const safeReturnTo = returnTo.startsWith('/') ? returnTo : '/dashboard'

      const state = signOAuthState({
        nonce: crypto.randomBytes(16).toString('hex'),
        returnTo: safeReturnTo,
      })

      const params = new URLSearchParams({
        client_id:     process.env.NT_GOOGLE_CLIENT_ID ?? '',
        redirect_uri:  `${process.env.NT_FRONTEND_URL}/api/auth/callback/google`,
        response_type: 'code',
        scope:         'openid email profile',
        state,
        access_type:   'offline',
        prompt:        'consent',
      })

      const url = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
      return reply.send({ success: true, data: { url } })
    })

    app.get('/api/auth/callback/google', async (req, reply) => {
      const query = req.query as { code?: string; state?: string; error?: string }
      const code  = query.code
      const state = query.state
      const error = query.error
      const ip    = req.ip

      const frontendUrl = process.env.NT_FRONTEND_URL || (() => {
        req.log.warn('[Google OAuth] NT_FRONTEND_URL not set, falling back to http://localhost:4200')
        return 'http://localhost:4200'
      })()
      const errorRedirect = (msg: string) => {
        const url = new URL('/sign-in', frontendUrl)
        url.searchParams.set('error', msg)
        return reply.redirect(url.toString())
      }

      if (error) {
        if (error === 'access_denied') return errorRedirect('Google sign-in was cancelled')
        return errorRedirect(`Google sign-in failed: ${error}`)
      }

      if (!code || !state) return errorRedirect('Invalid OAuth response — missing code or state')

      let statePayload: { nonce: string; returnTo: string }
      try {
        statePayload = verifyOAuthState(state)
      } catch {
        return errorRedirect('Invalid or expired OAuth state — possible CSRF attack')
      }

      const googleClientId = process.env.NT_GOOGLE_CLIENT_ID
      const googleClientSecret = process.env.NT_GOOGLE_CLIENT_SECRET
      if (!googleClientId || !googleClientSecret) {
        req.log.error('[Google OAuth] NT_GOOGLE_CLIENT_ID or NT_GOOGLE_CLIENT_SECRET not configured')
        return errorRedirect('Google sign-in is not configured')
      }

      let googleTokens: { access_token: string; refresh_token?: string; expires_in?: number; token_type: string }

      try {
        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            code,
            client_id:     googleClientId,
            client_secret: googleClientSecret,
            redirect_uri:  `${process.env.NT_FRONTEND_URL}/api/auth/callback/google`,
            grant_type:    'authorization_code',
          }),
        })

        if (!tokenRes.ok) return errorRedirect('Failed to complete Google sign-in — please try again')
        googleTokens = await tokenRes.json()
      } catch (err) {
        return errorRedirect('Connection failed during Google sign-in')
      }

      let profile: { email: string; name: string; picture?: string; id: string }
      try {
        const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
          headers: { Authorization: `Bearer ${googleTokens.access_token}` },
        })

        if (!profileRes.ok) return errorRedirect('Failed to fetch Google profile — please try again')
        profile = await profileRes.json()
        if (!profile.email) return errorRedirect('Google account has no email address')
      } catch (err) {
        return errorRedirect('Failed to load Google profile')
      }

      const emailNormalized = profile.email.toLowerCase().trim()
      let workspaceId: string, role: string, onboardingCompleted: boolean, userId: string
      let isNewUser = false

      try {
        const existingUser = await prisma.user.findUnique({
          where: { emailNormalized }, select: { id: true, onboardingCompleted: true, workspaceMemberships: { orderBy: { joinedAt: 'asc' }, take: 1, select: { workspaceId: true, role: true } } }
        })

        if (existingUser) {
          await prisma.user.update({
            where: { id: existingUser.id },
            data: { avatarUrl: profile.picture ?? undefined, lastLoginAt: new Date(), lastLoginIp: ip },
          })
          userId = existingUser.id
          onboardingCompleted = existingUser.onboardingCompleted
          const m = existingUser.workspaceMemberships[0]
          if (!m) throw new Error('Existing user has no workspace')
          workspaceId = m.workspaceId
          role = m.role
        } else {
          isNewUser = true
          const freePlan = await prisma.plan.findUnique({ where: { name: 'free' } })
          if (!freePlan) throw new Error('Free plan not seeded')

          const nameBase = profile.name?.split(' ')[0] || profile.email.split('@')[0]
          const slug = nameBase.toLowerCase().replace(/[^a-z0-9]/g, '') + '-' + Date.now().toString(36)

          const { user, workspace } = await prisma.$transaction(async (tx: any) => {
            const user = await tx.user.create({
              data: {
                email: profile.email, emailNormalized, name: profile.name || nameBase, avatarUrl: profile.picture,
                emailVerified: true, onboardingCompleted: false, planId: freePlan.id, lastLoginAt: new Date(), lastLoginIp: ip,
                passwordHash: '', 
              },
            })
            const workspace = await tx.workspace.create({
              data: { name: `${nameBase}'s Workspace`, slug, ownerId: user.id },
            })
            await tx.workspaceMember.create({
              data: { workspaceId: workspace.id, userId: user.id, role: 'OWNER' },
            })
            await tx.subscription.create({
              data: { workspaceId: workspace.id, planId: freePlan.id, status: 'ACTIVE', currentPeriodStart: new Date(), currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
            })
            return { user, workspace }
          })
          userId = user.id
          workspaceId = workspace.id
          role = 'OWNER'
          onboardingCompleted = false
        }
      } catch (err) {
        return errorRedirect('Failed to create account — please try again')
      }

      const accessToken = signAccessToken({ userId, workspaceId, role, onboardingCompleted })
      const { token: refreshToken } = await signRefreshToken(userId)

      const redirectTo = isNewUser || !onboardingCompleted ? '/onboarding' : statePayload.returnTo
      const cookies = getAuthCookies(accessToken, refreshToken)
      reply.header('Set-Cookie', cookies)
      return reply.redirect(new URL(redirectTo, frontendUrl).toString())
    })

}

const rateLimitOptions: RateLimitOptions = {
    max: Number.parseInt(
        system.getOrThrow(AppSystemProp.API_RATE_LIMIT_AUTHN_MAX),
        10,
    ),
    timeWindow: system.getOrThrow(AppSystemProp.API_RATE_LIMIT_AUTHN_WINDOW),
}



const SwitchPlatformRequestOptions = {
    config: {
        security: securityAccess.publicPlatform([PrincipalType.USER]),
        rateLimit: rateLimitOptions,
    },
    schema: {
        body: SwitchPlatformRequest,
    },
}

const SignUpRequestOptions = {
    config: {
        security: securityAccess.public(),
        rateLimit: rateLimitOptions,
    },
    schema: {
        body: SignUpRequest,
    },
}

const SignInRequestOptions = {
    config: {
        security: securityAccess.public(),
        rateLimit: rateLimitOptions,
    },
    schema: {
        body: SignInRequest,
    },
}

const ForgotPasswordRequestOptions = {
    config: {
        security: securityAccess.public(),
        rateLimit: {
            max: 10,
            timeWindow: '1 minute',
        },
    },
    schema: {
        body: Type.Object({
            email: Type.String({ format: 'email' }),
        }),
    },
}

const ResetPasswordRequestOptions = {
    config: {
        security: securityAccess.public(),
        rateLimit: rateLimitOptions,
    },
    schema: {
        body: ResetPasswordRequestBody,
    },
}
