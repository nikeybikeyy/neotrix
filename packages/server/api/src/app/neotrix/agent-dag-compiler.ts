// packages/server/api/src/app/neotrix/agent-dag-compiler.ts
// Phase 8: Deterministic DAG Compiler — Pure function, hashes config, emits immutable FlowVersion.

import { createHash } from 'crypto'
import {
    NeotrixAgent,
    FlowOperationType,
    FlowActionType,
    FlowTriggerType,
    ntId,
} from '@neotrix/shared'
import { flowService } from '../flows/flow/flow.service'
import { flowVersionService } from '../flows/flow-version/flow-version.service'
import { projectService } from '../project/project-service'
import { getPrismaClient } from '../lib/prisma/prisma-service'
import type { FastifyBaseLogger } from 'fastify'

/** Deterministically hash the agent config fields that affect execution. */
export function hashAgentConfig(agent: Partial<NeotrixAgent>): string {
    const payload = JSON.stringify({
        role: agent.role ?? '',
        systemPrompt: agent.systemPrompt ?? '',
        model: agent.model ?? 'openai/gpt-4o-mini',
        temperature: agent.temperature ?? 0.7,
        skills: [...(agent.skills ?? [])].sort(),
        triggers: agent.triggers ?? [],
    })
    return createHash('sha256').update(payload).digest('hex')
}

/**
 * Compiles the agent config into a new, immutable FlowVersion.
 * Skips compilation if the hash matches agent.compiledFlowHash.
 * On success, returns the new compiledFlowVersionId and compiledFlowHash.
 */
export async function compileAgentDag({
    agent,
    projectId,
    log,
}: {
    agent: NeotrixAgent
    projectId: string
    log: FastifyBaseLogger
}): Promise<{
    compiledFlowVersionId: string | null
    compiledFlowHash: string | null
    skipped: boolean
}> {
    const currentHash = hashAgentConfig(agent)

    if (agent.compiledFlowHash === currentHash && agent.compiledFlowVersionId) {
        log.info({ agentId: agent.id }, '[DAGCompiler] Config unchanged — skipping recompile.')
        return {
            compiledFlowVersionId: agent.compiledFlowVersionId,
            compiledFlowHash: currentHash,
            skipped: true,
        }
    }

    log.info({ agentId: agent.id, hash: currentHash }, '[DAGCompiler] Compiling new DAG snapshot.')

    let flowId = agent.internalFlowId

    // Ensure an underlying Flow exists — create one if missing
    if (!flowId) {
        log.info({ agentId: agent.id }, '[DAGCompiler] No internalFlowId found — creating underlying Flow.')
        const newFlow = await flowService(log).create({
            projectId,
            request: {
                displayName: agent.name,
                projectId,
            },
        })
        flowId = newFlow.id
        // Persist the internalFlowId immediately
        const prisma = getPrismaClient()
        await prisma.aIAgent.update({
            where: { id: agent.id },
            data: { internalFlowId: flowId },
        })
    }

    const platformId = await projectService.getPlatformId(projectId)

    // Fetch the flow with its current draft version
    const flow = await flowService(log).getOnePopulatedOrThrow({ id: flowId, projectId })
    let currentFlowVersion = flow.version

    // Step 1 — Set/reset trigger to standard webhook
    currentFlowVersion = await flowVersionService(log).applyOperation({
        projectId,
        userId: null,          // system-generated compilation
        platformId,
        flowVersion: currentFlowVersion,
        userOperation: {
            type: FlowOperationType.UPDATE_TRIGGER,
            request: {
                name: 'trigger',
                valid: true,
                displayName: 'Agent Webhook Trigger',
                type: FlowTriggerType.PIECE,
                settings: {
                    pieceName: '@neotrix/piece-webhook',
                    pieceVersion: '1.0.0',
                    triggerName: 'catch_request',
                    input: {},
                    inputUiInfo: {},
                },
            } as Record<string, unknown>,
        },
    })

    // Step 2 — Inject the deterministic LLM reasoning node with stable ID
    currentFlowVersion = await flowVersionService(log).applyOperation({
        projectId,
        userId: null,
        platformId,
        flowVersion: currentFlowVersion,
        userOperation: {
            type: FlowOperationType.ADD_ACTION,
            request: {
                parentStep: 'trigger',
                action: {
                    name: 'llm_think_node',             // Stable deterministic ID
                    type: FlowActionType.PIECE,
                    displayName: 'Think (AI Reasoning)',
                    valid: true,
                    settings: {
                        pieceName: '@neotrix/piece-openai',
                        pieceVersion: '0.7.1',
                        actionName: 'ask_chatgpt',
                        input: {
                            model: agent.model || 'gpt-4o',
                            roles: [{ role: 'user', content: '{{trigger.body.input}}' }],
                        },
                        inputUiInfo: {},
                    },
            } as Record<string, unknown>,
            },
        },
    })

    log.info({ agentId: agent.id, versionId: currentFlowVersion.id }, '[DAGCompiler] Compiled successfully.')

    return {
        compiledFlowVersionId: currentFlowVersion.id,
        compiledFlowHash: currentHash,
        skipped: false,
    }
}
