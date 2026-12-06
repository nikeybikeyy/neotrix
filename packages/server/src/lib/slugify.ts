import crypto from 'crypto'
import { prisma } from './prisma'

export async function generateUniqueWorkspaceSlug(base: string): Promise<string> {
  const sanitized = base
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 30)

  const slug = sanitized || 'workspace'

  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate =
      attempt === 0
        ? slug
        : `${slug.slice(0, 25)}-${crypto.randomBytes(3).toString('hex')}`

    const existing = await prisma.workspace.findUnique({
      where: { slug: candidate },
      select: { id: true },
    })

    if (!existing) return candidate
  }

  return `ws-${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`
}

export function sanitizeSlug(input: string, maxLength = 60): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, maxLength) || 'untitled'
}
