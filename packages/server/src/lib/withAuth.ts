import { FastifyRequest, FastifyReply } from 'fastify'
import { TokenExpiredError, JsonWebTokenError } from 'jsonwebtoken'
import { verifyAccessToken, hashToken } from './auth'
import { redis } from './redis'
import { prisma } from './prisma'

const ROLE_LEVELS: Record<string, number> = {
  AGENT_ONLY: 0,
  VIEWER:     1,
  EDITOR:     2,
  ADMIN:      3,
  OWNER:      4,
}

export interface AuthenticatedRequest extends FastifyRequest {
  user: {
    id: string
    workspaceId: string
    role: string
    onboardingCompleted: boolean
  }
}

export type RouteHandler = (
  req: AuthenticatedRequest,
  reply: FastifyReply
) => Promise<any> | void

function authError(
  reply: FastifyReply,
  message: string,
  code: string,
  status: number,
  extra?: Record<string, unknown>
) {
  return reply.status(status).send({ success: false, error: message, code, ...extra })
}

export function withAuth(requiredRole?: string) {
  return (handler: RouteHandler) => {
    return async (req: FastifyRequest, reply: FastifyReply) => {
      const authHeader = req.headers.authorization
      let token: string | undefined

      if (authHeader?.startsWith('Bearer ')) {
        token = authHeader.slice(7)
      } else {
        const cookies = req.headers.cookie
        if (cookies) {
           const match = cookies.match(/access_token=([^;]+)/)
           if (match) token = match[1]
        }
      }

      if (!token) return authError(reply, 'Authentication required', 'NO_TOKEN', 401)

      if (token.startsWith('ntx_')) {
        return handleApiKeyAuth(token, requiredRole, handler, req, reply)
      }

      let payload: any
      try {
        payload = verifyAccessToken(token)
      } catch (err: unknown) {
        if (err instanceof TokenExpiredError) {
          return authError(reply, 'Token expired', 'TOKEN_EXPIRED', 401)
        }
        if (err instanceof JsonWebTokenError) {
          return authError(reply, 'Invalid token', 'INVALID_TOKEN', 401)
        }
        
        req.log?.error?.({ err }, 'Generic authentication failure')
        return authError(reply, 'Internal authentication error', 'AUTH_INTERNAL_ERROR', 500)
      }

      if (payload.type !== 'access') return authError(reply, 'Invalid token type', 'INVALID_TOKEN_TYPE', 401)

      const isBlocked = await redis.get(`blocklist:${payload.jti}`)
      if (isBlocked) return authError(reply, 'Token has been revoked', 'TOKEN_REVOKED', 401)

      const cacheKey = `membership:${payload.sub}:${payload.workspaceId}`
      let membership: { role: string; permissions: unknown } | null = null

      const cached = await redis.get(cacheKey)
      if (cached) {
        membership = JSON.parse(cached)
      } else {
        const dbMembership = await prisma.workspaceMember.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId: payload.workspaceId,
              userId: payload.sub,
            },
          },
          select: { role: true, permissions: true },
        })

        if (dbMembership) {
          membership = { role: dbMembership.role, permissions: dbMembership.permissions }
          await redis.setex(cacheKey, 300, JSON.stringify(membership))
        }
      }

      if (!membership) return authError(reply, 'You do not have access to this workspace', 'NO_WORKSPACE_ACCESS', 403)

      if (requiredRole) {
        const userLevel = ROLE_LEVELS[membership.role] ?? 0
        const requiredLevel = ROLE_LEVELS[requiredRole] ?? 0
        if (userLevel < requiredLevel) {
          return authError(reply, `This action requires ${requiredRole} role or higher`, 'INSUFFICIENT_ROLE', 403, { required: requiredRole, current: membership.role })
        }
      }

      const authReq = req as AuthenticatedRequest
      authReq.user = {
        id: payload.sub,
        workspaceId: payload.workspaceId,
        role: membership.role,
        onboardingCompleted: payload.onboardingCompleted,
      }

      return handler(authReq, reply)
    }
  }
}

async function handleApiKeyAuth(
  rawKey: string,
  requiredRole: string | undefined,
  handler: RouteHandler,
  req: FastifyRequest,
  reply: FastifyReply
) {
  const keyHash = hashToken(rawKey)
  const ip = req.ip

  const apiKey = await prisma.apiKey.findUnique({
    where: { keyHash },
    select: { id: true, userId: true, workspaceId: true, scopes: true, expiresAt: true, revokedAt: true },
  })

  if (!apiKey) return authError(reply, 'Invalid API key', 'API_KEY_INVALID', 401)
  if (apiKey.revokedAt) return authError(reply, 'API key has been revoked', 'API_KEY_REVOKED', 401)
  if (apiKey.expiresAt && apiKey.expiresAt < new Date()) return authError(reply, 'API key has expired', 'API_KEY_EXPIRED', 401)

  const membership = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId: apiKey.workspaceId, userId: apiKey.userId } },
    select: { role: true },
  })

  if (!membership) return authError(reply, 'API key workspace access lost', 'NO_WORKSPACE_ACCESS', 403)

  if (requiredRole) {
    const userLevel = ROLE_LEVELS[membership.role] ?? 0
    const requiredLevel = ROLE_LEVELS[requiredRole] ?? 0
    if (userLevel < requiredLevel) {
      return authError(reply, `This action requires ${requiredRole} role or higher`, 'INSUFFICIENT_ROLE', 403)
    }
  }

  prisma.apiKey.update({
    where: { id: apiKey.id },
    data: { lastUsedAt: new Date(), lastUsedIp: ip },
  }).catch(() => {})

  const authReq = req as AuthenticatedRequest
  authReq.user = {
    id: apiKey.userId,
    workspaceId: apiKey.workspaceId,
    role: membership.role,
    onboardingCompleted: true,
  }

  return handler(authReq, reply)
}

export const withAnyAuth    = withAuth()
export const withViewerAuth = withAuth('VIEWER')
export const withEditorAuth = withAuth('EDITOR')
export const withAdminAuth  = withAuth('ADMIN')
export const withOwnerAuth  = withAuth('OWNER')

export async function invalidateMembershipCache(userId: string, workspaceId: string): Promise<void> {
  await redis.del(`membership:${userId}:${workspaceId}`)
}

export async function invalidateAllMembershipCaches(userId: string): Promise<void> {
  const keys = await redis.keys(`membership:${userId}:*`)
  if (keys.length > 0) {
    await redis.del(...keys)
  }
}
