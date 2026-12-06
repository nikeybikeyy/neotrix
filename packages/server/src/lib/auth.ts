import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { prisma } from './prisma'

// ── Key loading ───────────────────────────────────────────────────────
function getPrivateKey(): string {
  const key = process.env.JWT_PRIVATE_KEY
  if (!key) throw new Error('JWT_PRIVATE_KEY environment variable is not set')
  return key.replace(/\\n/g, '\n')
}

function getPublicKey(): string {
  const key = process.env.JWT_PUBLIC_KEY
  if (!key) throw new Error('JWT_PUBLIC_KEY environment variable is not set')
  return key.replace(/\\n/g, '\n')
}

export interface AccessTokenPayload {
  sub: string
  workspaceId: string
  role: string
  onboardingCompleted: boolean
  type: 'access'
  jti: string
  iat: number
  exp: number
}

export interface RefreshTokenPayload {
  sub: string
  familyId: string
  type: 'refresh'
  jti: string
  iat: number
  exp: number
}

export interface MfaPendingPayload {
  sub: string
  type: 'mfa-pending'
  jti: string
  iat: number
  exp: number
}

export function signAccessToken(params: {
  userId: string
  workspaceId: string
  role: string
  onboardingCompleted: boolean
}): string {
  return jwt.sign(
    {
      sub: params.userId,
      workspaceId: params.workspaceId,
      role: params.role,
      onboardingCompleted: params.onboardingCompleted,
      type: 'access',
      jti: crypto.randomUUID(),
    },
    getPrivateKey(),
    { algorithm: 'RS256', expiresIn: '15m' }
  )
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, getPublicKey(), {
    algorithms: ['RS256'],
  }) as AccessTokenPayload
}

export async function signRefreshToken(
  userId: string,
  existingFamilyId?: string
): Promise<{ token: string; familyId: string }> {
  const familyId = existingFamilyId ?? crypto.randomUUID()
  const jti = crypto.randomUUID()

  const token = jwt.sign(
    { sub: userId, familyId, type: 'refresh', jti },
    getPrivateKey(),
    { algorithm: 'RS256', expiresIn: '7d' }
  )

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
  await prisma.refreshTokenFamily.create({
    data: { userId, familyId, tokenHash },
  })

  return { token, familyId }
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  return jwt.verify(token, getPublicKey(), {
    algorithms: ['RS256'],
  }) as RefreshTokenPayload
}

export async function rotateRefreshToken(
  incomingToken: string
): Promise<{ newToken: string; userId: string } | null> {
  let payload: RefreshTokenPayload
  try {
    payload = verifyRefreshToken(incomingToken)
  } catch {
    return null
  }

  if (payload.type !== 'refresh') return null

  const tokenHash = crypto.createHash('sha256').update(incomingToken).digest('hex')
  const record = await prisma.refreshTokenFamily.findUnique({
    where: { tokenHash },
  })

  if (!record) return null

  if (record.revoked) {
    await prisma.refreshTokenFamily.updateMany({
      where: { familyId: payload.familyId },
      data: { revoked: true },
    })
    console.warn(`[AUTH] SECURITY: Refresh token reuse detected. Family ${payload.familyId} revoked. User: ${record.userId}`)
    return null
  }

  await prisma.refreshTokenFamily.update({
    where: { tokenHash },
    data: { revoked: true, usedAt: new Date() },
  })

  const { token: newToken } = await signRefreshToken(record.userId, payload.familyId)
  return { newToken, userId: record.userId }
}

export function signMfaPendingToken(userId: string): string {
  return jwt.sign(
    { sub: userId, type: 'mfa-pending', jti: crypto.randomUUID() },
    getPrivateKey(),
    { algorithm: 'RS256', expiresIn: '5m' }
  )
}

export function verifyMfaPendingToken(token: string): MfaPendingPayload {
  const payload = jwt.verify(token, getPublicKey(), {
    algorithms: ['RS256'],
  }) as MfaPendingPayload
  if (payload.type !== 'mfa-pending') {
    throw new Error('Token is not an MFA pending token')
  }
  return payload
}

export function getAuthCookies(accessToken: string, refreshToken: string): string[] {
  const isProduction = process.env.NODE_ENV === 'production'
  const baseOpts = [
    'HttpOnly',
    isProduction ? 'Secure' : '',
    'SameSite=Strict',
    'Path=/',
  ].filter(Boolean).join('; ')

  return [
    `access_token=${accessToken}; ${baseOpts}; Max-Age=${15 * 60}`,
    `refresh_token=${refreshToken}; ${baseOpts}; Max-Age=${7 * 24 * 60 * 60}`
  ]
}

export function getClearAuthCookies(): string[] {
  return [
    'access_token=; HttpOnly; Path=/; Max-Age=0',
    'refresh_token=; HttpOnly; Path=/; Max-Age=0'
  ]
}

export function signOAuthState(payload: { nonce: string; returnTo: string }): string {
  return jwt.sign(
    { ...payload, type: 'oauth-state' },
    getPrivateKey(),
    { algorithm: 'RS256', expiresIn: '10m' }
  )
}

export function verifyOAuthState(state: string): { nonce: string; returnTo: string } {
  const payload = jwt.verify(state, getPublicKey(), {
    algorithms: ['RS256'],
  }) as { nonce: string; returnTo: string; type: string }
  if (payload.type !== 'oauth-state') throw new Error('Invalid state token type')
  return { nonce: payload.nonce, returnTo: payload.returnTo }
}

export function getRemainingTtl(token: string): number {
  try {
    const decoded = jwt.decode(token) as { exp?: number } | null
    if (!decoded?.exp) return 0
    return Math.max(0, decoded.exp - Math.floor(Date.now() / 1000))
  } catch {
    return 0
  }
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}
