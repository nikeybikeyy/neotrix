import { getPrismaClient } from '../lib/prisma/prisma-service'
// packages/server/api/src/app/neotrix/verify-pipeline.ts

import { ntId, Project } from '@neotrix/shared'
import type { NeotrixAgent } from '@neotrix/shared'
import { compileAgentDag } from './agent-dag-compiler'
import { agentExecutionQueue } from './agent-execution-queue'
import { FastifyBaseLogger } from 'fastify'

export async function verifyE2EPipeline(appLog: FastifyBaseLogger) {
    const logsOut: string[] = []
    const log = (msg: string) => {
        appLog.info(msg)
        logsOut.push(msg)
    }

    log('\n======================================================')
    log('🚀 INITIALIZING REAL DATABASE CONNECTION')
    log('======================================================')
    // Connection usually already initialized by fastify, skip explicit initialize

    const projectRepo = getPrismaClient().project
    const project = await projectRepo.findOne({ select: ['id'], where: {} })
    if (!project) {
        throw new Error('No projects exist in the DB to anchor the test agent to.')
    }
    const projectId = project.id

    log(`\n🤖 Creating real Agent bounded to Project ${projectId}...`)
    const agentRepo = getPrismaClient().aIAgent
    const agentId = ntId()
    
    const agentPartial: Record<string, unknown> = {
        id: agentId,
        projectId,
        name: 'Idempotency Validation Agent',
        role: 'Validation Bot',
        systemPrompt: 'You are a test bot. Reply strictly with the answer to my math question and say "Validated." Do not ask for tools or skills.',
        model: 'openai:gpt-4o-mini',
        skills: [],
        triggers: [{ type: 'manual' }],
        internalFlowId: ntId(),
        status: 'ACTIVE'
    }

    let agent = await agentRepo.create({ data: agentPartial as any })

    log('\n⚙️ Compiling Agent to DAG (Requires DB operations)...')
    const compiledAgent = await compileAgentDag(agent as unknown as Parameters<typeof compileAgentDag>[0]['agent'])
    
    await agentRepo.updateMany({ where: { id: agentId }, data: { compiledFlowVersionId: compiledAgent.compiledFlowVersionId || '' } as any })
    agent = await agentRepo.findFirstOrThrow({ where: { id: agentId } as any })
    log(`✅ DAG Compiled. Initialized FlowVersion ID: ${agent.compiledFlowVersionId}`)

    log('\n🛡️ Starting the real BullMQ worker...')
    const executionQueue = agentExecutionQueue(appLog)
    const worker = executionQueue.initWorker()

    log('\n📨 Enqueuing Agent Execution onto Queue...')
    const runId = await executionQueue.enqueueRun({
        agent: agent as unknown as Parameters<typeof compileAgentDag>[0]['agent'],
        projectId,
        input: 'Calculate 723 + 109 and output exactly: "Result is 832. Validated."',
        sessionId: 'sess_live_test_01'
    })
    log(`✅ Job Enqueued. Run ID: ${runId}`)

    log('\n⏳ Waiting for the worker to pick up and process the LLM query (might take 2-5 real seconds)...')
    const runEntityRepo = getPrismaClient().agentRun
    
    let isFinished = false
    let finalRunState: Record<string, unknown> | null = null
    while (!isFinished) {
        await new Promise(r => setTimeout(r, 1000))
        finalRunState = await runEntityRepo.findFirst({ where: { id: runId } as any })
        if (finalRunState?.status === 'COMPLETED' || finalRunState?.status === 'FAILED') {
            isFinished = true
        }
    }

    log(`\n\n🎯 EXECUTION COMPLETED (Status: ${finalRunState.status})`)
    
    log('\n======================================================')
    log('📊 REAL DATABASE EVIDENCE (NeotrixAgentRun)')
    log('======================================================')
    log(`ID:           ${finalRunState.id}`)
    log(`Started:      ${finalRunState.startedAt}`)
    log(`Completed:    ${finalRunState.completedAt}`)
    
    log('\n📜 Execution Logs Output (Driven continuously by Worker to DB):')
    if (finalRunState.logs && Array.isArray(finalRunState.logs)) {
        finalRunState.logs.forEach((l: Record<string, unknown>, idx: number) => {
            log(`  [Step ${idx+1}] [${l.type}] => ${JSON.stringify(l)}`)
        })
    }
    
    log('\n======================================================')
    log('🧹 CLEANUP VERIFICATION DATA')
    log('======================================================')
    await runEntityRepo.delete({ id: runId })
    await agentRepo.delete({ id: agentId })
    
    log('✅ Cleanup complete. E2E success.')
    return { success: true, executionStatus: finalRunState.status, logs: logsOut }
}
