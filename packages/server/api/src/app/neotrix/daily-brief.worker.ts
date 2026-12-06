// Phase 13 Day 5: DailyBrief Worker — Idempotent, Job-Locked, Retry Max 2
import { FastifyBaseLogger } from 'fastify'
import { getPrismaClient } from '../lib/prisma/prisma-service'

interface DailyBriefJobData {
    agentId: string
    workspaceId: string
    date: string
}

/**
 * Generates a daily brief for the agent.
 * GUARANTEES:
 * - Idempotent: unique constraint on (agentId, date) prevents duplicates
 * - Observable: logs every step (input, execution, output, failure)
 * - No-fallback: fails visibly, never writes fake data
 */
export async function executeDailyBriefJob(data: DailyBriefJobData, log: FastifyBaseLogger) {
    const { agentId, workspaceId, date } = data
    const briefDate = new Date(date)

    log.info({ agentId, date }, '[DailyBriefWorker] Starting brief generation')

    const prisma = getPrismaClient()

    // 1. Idempotency check — if brief already exists for this date, skip
    const existing = await prisma.dailyBrief.findFirst({
        where: { agentId, date: briefDate },
    })

    if (existing) {
        log.info({ agentId, date }, '[DailyBriefWorker] Brief already exists, skipping (idempotent)')
        return { status: 'skipped', reason: 'already_exists', briefId: existing.id }
    }

    // 2. Gather real stats from the last 24 hours
    const yesterday = new Date(briefDate)
    yesterday.setDate(yesterday.getDate() - 1)

    const [activities, deals, contacts, runs] = await Promise.all([
        prisma.crmActivity.count({
            where: { agentId, createdAt: { gte: yesterday, lt: briefDate } },
        }),
        prisma.crmDeal.count({
            where: { agentId, createdAt: { gte: yesterday, lt: briefDate } },
        }),
        prisma.crmContact.count({
            where: { agentId, createdAt: { gte: yesterday, lt: briefDate } },
        }),
        prisma.agentActivityLog.count({
            where: { agentId, createdAt: { gte: yesterday, lt: briefDate } },
        }),
    ])

    const stats = { activities, deals, contacts, runs }

    const briefText = [
        `Daily Brief for ${date}`,
        `---`,
        `Activities: ${activities}`,
        `New Deals: ${deals}`,
        `New Contacts: ${contacts}`,
        `Execution Runs: ${runs}`,
        activities === 0 && deals === 0 && contacts === 0
            ? 'No significant activity recorded.'
            : 'System operational. Review dashboard for details.',
    ].join('\n')

    try {
        const brief = await prisma.dailyBrief.create({
            data: {
                agentId,
                workspaceId,
                date: briefDate,
                brief: briefText,
                stats,
                deliveredAt: new Date(),
            },
        })

        log.info({ agentId, briefId: brief.id }, '[DailyBriefWorker] Brief created successfully')
        return { status: 'success', briefId: brief.id, stats }
    } catch (err: any) {
        if (err.code === 'P2002') {
            log.info({ agentId, date }, '[DailyBriefWorker] Duplicate detected (race), skipping')
            return { status: 'skipped', reason: 'duplicate_race' }
        }
        log.error({ agentId, error: err.message }, '[DailyBriefWorker] Brief creation FAILED')
        throw err
    }
}

export async function triggerDailyBriefs(log: FastifyBaseLogger) {
    const today = new Date().toISOString().split('T')[0]
    const prisma = getPrismaClient()

    const agents = await prisma.aIAgent.findMany({
        where: { status: 'ACTIVE', deletedAt: null },
        select: { id: true, workspaceId: true },
    })

    log.info({ count: agents.length, date: today }, '[DailyBriefWorker] Triggering briefs for all active agents')

    const results = await Promise.allSettled(
        agents.map((agent) =>
            executeDailyBriefJob({ agentId: agent.id, workspaceId: agent.workspaceId, date: today }, log)
        )
    )

    const succeeded = results.filter(r => r.status === 'fulfilled').length
    const failed = results.filter(r => r.status === 'rejected').length

    log.info({ succeeded, failed, total: agents.length }, '[DailyBriefWorker] Batch complete')
    return { succeeded, failed, total: agents.length }
}
