import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import speakeasy from 'speakeasy'
import QRCode from 'qrcode'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { z } from 'zod'
import { prisma } from '../../../../src/lib/prisma'
import { redis } from '../../../../src/lib/redis'
import { credentialVault } from '../../../../src/lib/credential-vault'
import {
  signAccessToken,
  signRefreshToken,
  verifyMfaPendingToken,
  getAuthCookies,
} from '../../../../src/lib/auth'
import { withAnyAuth, AuthenticatedRequest } from '../../../../src/lib/withAuth'

export const mfaController: FastifyPluginAsyncTypebox = async (app) => {
  // ── POST /api/auth/mfa/setup ────────────────────────────────────────
  app.post('/api/auth/mfa/setup', withAnyAuth(async (req: AuthenticatedRequest, reply: any) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { mfaEnabled: true, email: true, name: true },
    })

    if (!user) return reply.status(404).send({ success: false, error: 'User not found' })

    if (user.mfaEnabled) {
      return reply.status(400).send({
        success: false,
        error: 'MFA is already enabled. Disable it first before setting up again.',
        code: 'MFA_ALREADY_ENABLED',
      })
    }

    const secret = speakeasy.generateSecret({
      name: `Neotrix (${user.email})`,
      issuer: 'Neotrix AI OS',
      length: 20,
    })

    const qrCodeDataUrl = await QRCode.toDataURL(secret.otpauth_url!, {
      width: 256,
      margin: 1,
      color: { dark: '#F0EEFF', light: '#04030A' },
    })

    await redis.setex(`mfa:setup:${req.user.id}`, 600, secret.base32)

    return reply.send({
      success: true,
      data: {
        qrCodeDataUrl,
        manualEntryKey: secret.base32,
      },
    })
  }))

  // ── POST /api/auth/mfa/enable ───────────────────────────────────────
  const enableSchema = z.object({ code: z.string().length(6) })

  app.post('/api/auth/mfa/enable', withAnyAuth(async (req: AuthenticatedRequest, reply: any) => {
    const parsed = enableSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({
        success: false, error: '6-digit verification code required', code: 'VALIDATION_ERROR',
      })
    }

    const base32Secret = await redis.get(`mfa:setup:${req.user.id}`)
    if (!base32Secret) {
      return reply.status(400).send({
        success: false,
        error: 'MFA setup session expired — please start the setup process again',
        code: 'SETUP_SESSION_EXPIRED',
      })
    }

    const isValid = speakeasy.totp.verify({
      secret: base32Secret,
      encoding: 'base32',
      token: parsed.data.code,
      window: 1,
    })

    if (!isValid) {
      return reply.status(400).send({
        success: false,
        error: 'Invalid verification code — check your authenticator app and try again',
        code: 'INVALID_TOTP_CODE',
      })
    }

    const plainBackupCodes = Array.from({ length: 10 }, () =>
      crypto.randomBytes(8).toString('hex')
    )

    const hashedBackupCodes = await Promise.all(
      plainBackupCodes.map(code => bcrypt.hash(code, 10))
    )

    const encryptedSecret = credentialVault.encrypt(base32Secret)

    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        mfaEnabled: true,
        mfaSecret: encryptedSecret as string,
        backupCodes: hashedBackupCodes,
      },
    })

    await redis.del(`mfa:setup:${req.user.id}`)

    await prisma.auditLog.create({
      data: {
        workspaceId: req.user.workspaceId,
        userId: req.user.id,
        action: 'user.mfa_enabled',
        resourceType: 'user',
        resourceId: req.user.id,
      },
    })

    return reply.send({
      success: true,
      data: { backupCodes: plainBackupCodes },
    })
  }))

  // ── POST /api/auth/mfa/challenge ────────────────────────────────────
  const challengeSchema = z.object({
    tempToken: z.string().min(1),
    code:      z.string().min(6).max(16),
  })

  app.post('/api/auth/mfa/challenge', async (req, reply) => {
    const parsed = challengeSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: 'Invalid request', code: 'VALIDATION_ERROR' })
    }

    const { tempToken, code } = parsed.data

    let pendingPayload: { sub: string }
    try {
      pendingPayload = verifyMfaPendingToken(tempToken) as { sub: string }
    } catch {
      return reply.status(401).send({
        success: false,
        error: 'MFA session expired — please sign in again',
        code: 'MFA_SESSION_EXPIRED',
      })
    }

    const user = await prisma.user.findUnique({
      where: { id: pendingPayload.sub, deletedAt: null },
      select: {
        id: true, mfaSecret: true, backupCodes: true, onboardingCompleted: true,
        workspaceMemberships: { orderBy: { joinedAt: 'asc' }, take: 1, select: { workspaceId: true, role: true } },
      },
    })

    if (!user || !user.mfaSecret) {
      return reply.status(401).send({ success: false, error: 'Account not found', code: 'USER_NOT_FOUND' })
    }

    let verified = false
    let usedBackupCodeIndex = -1

    if (code.length === 6) {
      const decryptedSecret = credentialVault.decrypt(user.mfaSecret) as string
      verified = speakeasy.totp.verify({
        secret: decryptedSecret,
        encoding: 'base32',
        token: code,
        window: 1,
      })
    } else if (code.length >= 8) {
      for (let i = 0; i < user.backupCodes.length; i++) {
        const match = await bcrypt.compare(code, user.backupCodes[i])
        if (match) {
          verified = true
          usedBackupCodeIndex = i
          break
        }
      }
    }

    if (!verified) {
      return reply.status(401).send({
        success: false, error: 'Invalid verification code', code: 'INVALID_MFA_CODE',
      })
    }

    if (usedBackupCodeIndex >= 0) {
      const updatedCodes = user.backupCodes.filter((_, i) => i !== usedBackupCodeIndex)
      await prisma.user.update({ where: { id: user.id }, data: { backupCodes: updatedCodes } })
    }

    const membership = user.workspaceMemberships[0]
    if (!membership) {
      return reply.status(500).send({ success: false, error: 'No workspace', code: 'NO_WORKSPACE' })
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

    return reply.send({
      success: true,
      data: {
        redirectTo: user.onboardingCompleted ? '/dashboard' : '/onboarding',
        backupCodesRemaining: usedBackupCodeIndex >= 0 ? user.backupCodes.length - 1 : undefined,
      },
    })
  })

  // ── POST /api/auth/mfa/disable ──────────────────────────────────────
  const disableSchema = z.object({
    password: z.string().min(1, 'Password is required to disable MFA'),
  })

  app.post('/api/auth/mfa/disable', withAnyAuth(async (req: AuthenticatedRequest, reply: any) => {
    const parsed = disableSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: 'Password required', code: 'VALIDATION_ERROR' })
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { passwordHash: true, mfaEnabled: true },
    })

    if (!user?.mfaEnabled) {
      return reply.status(400).send({ success: false, error: 'MFA is not enabled', code: 'MFA_NOT_ENABLED' })
    }

    if (!user.passwordHash) {
      return reply.status(400).send({
        success: false,
        error: 'OAuth accounts cannot have MFA — sign in with password first',
        code: 'NO_PASSWORD',
      })
    }

    const isValidPw = await bcrypt.compare(parsed.data.password, user.passwordHash)
    if (!isValidPw) {
      return reply.status(401).send({ success: false, error: 'Incorrect password', code: 'INVALID_PASSWORD' })
    }

    await prisma.user.update({
      where: { id: req.user.id },
      data: { mfaEnabled: false, mfaSecret: null, backupCodes: [] },
    })

    await prisma.auditLog.create({
      data: {
        workspaceId: req.user.workspaceId,
        userId: req.user.id,
        action: 'user.mfa_disabled',
        resourceType: 'user',
        resourceId: req.user.id,
      },
    })

    return reply.send({ success: true })
  }))

  // ── POST /api/onboarding/complete ───────────────────────────────────
  app.post('/api/onboarding/complete', withAnyAuth(async (req: AuthenticatedRequest, reply: any) => {
    await prisma.user.update({
      where: { id: req.user.id },
      data: { onboardingCompleted: true },
    })

    const accessToken = signAccessToken({
      userId: req.user.id,
      workspaceId: req.user.workspaceId,
      role: req.user.role,
      onboardingCompleted: true,
    })
    const { token: refreshToken } = await signRefreshToken(req.user.id)

    const cookies = getAuthCookies(accessToken, refreshToken)
    reply.header('Set-Cookie', cookies)

    return reply.send({ success: true, data: { redirectTo: '/dashboard' } })
  }))

  // Health-check only: removed previous debug endpoint that leaked sensitive config
}
