// packages/server/api/src/app/neotrix/agent-context-engine.ts
// Phase 8: Traceable Agent Context Engine
// Deterministically builds the LLM context string from agent identity and conversation memory.

import { NeotrixAgent } from '@neotrix/shared'
import { getPrismaClient } from '../lib/prisma/prisma-service'

export type ContextEngineOutput = {
    contextStr: string
    metadata: {
        messagesUsed: number
        variablesInjected: string[]
        timestamp: string
    }
}

/**
 * Generates a frozen, deterministic context string for the LLM execution.
 * Pulls agent goal, role, system prompt, and recent conversational memory.
 */
export async function buildDeterminizedContext({
    agent,
    sessionId,
}: {
    agent: NeotrixAgent
    projectId: string   // kept for API consistency but not used in query (no projectId on message entity)
    sessionId?: string
}): Promise<ContextEngineOutput> {
    const variablesInjected: string[] = []
    const timestamp = new Date().toISOString()

    let contextStr = `[AGENT IDENTITY]\nName: ${agent.name}\n`
    variablesInjected.push('agent.name')

    if (agent.role) {
        contextStr += `Role: ${agent.role}\n`
        variablesInjected.push('agent.role')
    }

    if (agent.systemPrompt) {
        contextStr += `[SYSTEM INSTRUCTIONS]\n${agent.systemPrompt}\n`
        variablesInjected.push('agent.systemPrompt')
    }

    contextStr += `\n[ENVIRONMENT]\nCurrent Time (UTC): ${timestamp}\n`
    variablesInjected.push('sys.time')

    // Load deterministic conversational memory — query by sessionId only
    let messagesUsed = 0
    if (sessionId) {
        const prisma = getPrismaClient()
        const recentMessages = await prisma.message.findMany({
            where: { conversationId: sessionId },
            orderBy: { createdAt: 'desc' },
            take: 20,
        })

        if (recentMessages.length > 0) {
            contextStr += `\n[CONVERSATION HISTORY]\n`
            recentMessages.reverse().forEach(msg => {
                contextStr += `${msg.role.toUpperCase()}: ${msg.content}\n`
                messagesUsed++
            })
            variablesInjected.push('memory.conversation')
        }
    }

    return {
        contextStr,
        metadata: {
            messagesUsed,
            variablesInjected,
            timestamp,
        },
    }
}
