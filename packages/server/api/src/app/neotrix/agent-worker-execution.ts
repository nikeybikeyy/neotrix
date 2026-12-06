import { getPrismaClient } from '../lib/prisma/prisma-service'
// packages/server/api/src/app/neotrix/agent-worker-execution.ts
// Phase 8 + 8.5 + C2: Distributed Execution Node Engine
// NOW WITH: Multi-Step Planning (Manus-Level Autonomy)
//
// GUARANTEES:
// - Exactly-once tool execution even under retries, crashes, and replays
// - Multi-step planning with reflection when agent model is set to 'auto' or complex tasks detected
// - Graceful fallback to single-pass execution for simple queries
// - All tool results cached in DB, replays use cache

import { FastifyBaseLogger } from 'fastify'
import { toolExecutor } from './tool-executor'
import { flowVersionService } from '../flows/flow-version/flow-version.service'
import { resolveAIProvider, createAIClient } from './resolve-ai-provider'
import { buildOpenRouterTools } from './capability-schemas'
import { projectService } from '../project/project-service'
import { safeToolExecution } from './agent-idempotency.service'
import { openRouterService, type ToolDefinition } from './openrouter.service'
import { AgentPlanner } from './agent-planner'
import { withSpan } from './observability'

export type EmitEventFn = (runId: string, type: string, payload: Record<string, unknown>) => Promise<void>

// ─── Complexity Heuristic ───────────────────────────────────────────────────
function shouldUsePlanner(input: string, toolCount: number): boolean {
    // Use planner for complex requests
    const wordCount = input.split(/\s+/).length
    const hasMultipleIntents = input.includes(' and ') || input.includes(' then ')
    const isLongRequest = wordCount > 50
    const hasTools = toolCount > 0
    
    return (hasMultipleIntents && hasTools) || (isLongRequest && hasTools) || wordCount > 100
}

/**
 * runAgentExecutionGraph
 *
 * Executes the compiled DAG with two modes:
 * 1. PLANNER MODE (complex tasks): PLAN → REFLECT → EXECUTE → VERIFY → ITERATE
 * 2. DIRECT MODE (simple tasks): Single-pass LLM reasoning with tool calls
 *
 * Mode is auto-selected based on input complexity and available tools.
 */
export async function runAgentExecutionGraph({
    runId,
    agentId,
    projectId,
    compiledFlowVersionId,
    contextStr,
    input,
    emitEvent,
    log,
    deterministicModelOverride,
    simulate503,
}: {
    runId: string
    agentId: string
    projectId: string
    compiledFlowVersionId: string
    contextStr: string
    input: unknown
    emitEvent: EmitEventFn
    log: FastifyBaseLogger
    deterministicModelOverride?: string
    simulate503?: boolean
}): Promise<{
    output: string
    attemptedModels: string[]
    finalModelUsed: string
    routingDecision?: string
    reason?: string
    estimatedCost?: number
    routingHash?: string
    planSteps?: Array<{ id: string; description: string; status: string; durationMs?: number }>
}> {
    // ─── 1. Lock to the immutable DAG snapshot ─────────────────────────────────
    const flowVersion = await flowVersionService(log).getOneOrThrow(compiledFlowVersionId)

    // ─── 2. Read agent model/skills snapshot (read-only) ───────────────────────
    const agentRepo = getPrismaClient().aIAgent
    const agent = await agentRepo.findFirstOrThrow({ where: { id: agentId } as any })

    // ─── 3. Resolve AI provider ────────────────────────────────────────────────
    const platformId = await projectService.getPlatformId(projectId)
    const provider = await resolveAIProvider(platformId, log)

    await emitEvent(runId, 'llm_step', { step: 'Resolving deterministic capabilities' })

    // Build tool list filtered to agent's enabled skills
    const tools = buildOpenRouterTools(agent.skills)

    const inputString = typeof input === 'string' ? input : ((input as Record<string, unknown>)?.message as string ?? JSON.stringify(input))

    // ─── 3.5 Execution Governance & Policy Check (Phase 0B) ────────────────────
    const { ExecutionPolicyEngine } = await import('../observability/replay/execution-policy-engine')
    const policyEngine = new ExecutionPolicyEngine(log)
    
    // Compute a baseline execution confidence score (would be dynamically computed by a confidence model)
    const baselineConfidence = agent.status === 'ACTIVE' ? 0.98 : 0.85
    
    const policyResult = await policyEngine.evaluateAction({
        operatorId: agentId,
        workspaceId: projectId,
        actionType: 'ORCHESTRATOR_START', // Baseline pre-flight check
        integrationName: tools.length > 0 ? tools[0].function.name : 'none',
        payload: { inputString },
        confidenceScore: baselineConfidence
    })

    if (!policyResult.isApproved) {
        await emitEvent(runId, 'execution_error', { 
            error: policyResult.reason, 
            confidenceScore: baselineConfidence,
            requiresHumanVerification: policyResult.requiresHumanVerification
        })
        throw new Error(`[Execution Governance] ${policyResult.reason}`)
    }

    await emitEvent(runId, 'llm_step', { step: 'Governance verification passed' })

    // ─── 4. Smart Router (Phase 9.5) ───────────────────────────────────────────
    let currentModel = agent.model || 'google/gemini-flash-1.5'
    let routingDecision: string | undefined
    let reason: string | undefined
    let estimatedCost: number | undefined
    let routingHash: string | undefined

    if (currentModel === 'auto' && !deterministicModelOverride) {
        const { smartModelRouter } = await import('@neotrix/shared')
        const taskType = tools.length > 0 ? 'tool_call' : (inputString.length > 2000 ? 'reasoning' : 'chat')
        const requiresVision = inputString.includes('data:image/')

        const routeResult = smartModelRouter({
            taskType,
            inputLength: Math.ceil(inputString.length / 4),
            requiresVision,
            priority: 'cost',
            expectedOutputTokens: 1000,
        })

        currentModel = routeResult.selectedModel
        routingDecision = routeResult.selectedModel
        reason = routeResult.reason
        estimatedCost = routeResult.estimatedCost
        routingHash = routeResult.routingHash

        await emitEvent(runId, 'model_routing', {
            selected: routingDecision,
            reason: reason || '',
            estimatedCost: estimatedCost || 0,
            routingHash: routingHash || '',
        })
    }

    if (deterministicModelOverride) {
        currentModel = deterministicModelOverride
    }

    // ─── 5. Decide execution mode ──────────────────────────────────────────────
    const usePlanner = shouldUsePlanner(inputString, tools.length) && !deterministicModelOverride

    if (usePlanner) {
        return executePlannerMode({
            runId, agentId, projectId, platformId, compiledFlowVersionId,
            contextStr, inputString, currentModel, tools, emitEvent, log,
            deterministicModelOverride, routingDecision, reason, estimatedCost, routingHash,
        })
    } else {
        return executeDirectMode({
            runId, agentId, projectId, platformId, compiledFlowVersionId,
            contextStr, inputString, currentModel, tools, emitEvent, log,
            deterministicModelOverride, simulate503, routingDecision, reason, estimatedCost, routingHash,
        })
    }
}

// ─── PLANNER MODE (Multi-Step) ──────────────────────────────────────────────

async function executePlannerMode(params: {
    runId: string; agentId: string; projectId: string; platformId: string
    compiledFlowVersionId: string; contextStr: string; inputString: string
    currentModel: string; tools: ToolDefinition[]; emitEvent: EmitEventFn
    log: FastifyBaseLogger; deterministicModelOverride?: string
    routingDecision?: string; reason?: string; estimatedCost?: number; routingHash?: string
}): Promise<{
    output: string; attemptedModels: string[]; finalModelUsed: string
    routingDecision?: string; reason?: string; estimatedCost?: number; routingHash?: string
    planSteps?: Array<{ id: string; description: string; status: string; durationMs?: number }>
}> {
    const { runId, projectId, platformId, contextStr, inputString, currentModel, tools, emitEvent, log } = params

    await emitEvent(runId, 'execution_mode', { mode: 'PLANNER', description: 'Multi-step planning with reflection' })

    const toolNames = tools.map(t => t.function.name)

    // Create LLM call function for the planner
    const llmCall = async (messages: Array<{ role: string; content: string }>) => {
        return withSpan('planner.llm_call', { model: currentModel, runId }, async (span) => {
            const payload = {
                model: currentModel,
                messages,
                tools: tools.length > 0 ? tools : undefined,
            }
            const { message, attemptedModels, finalModelUsed } = await openRouterService.chat(
                payload as Parameters<typeof openRouterService.chat>[0],
                undefined,
                params.deterministicModelOverride,
            )
            span.setAttribute('finalModelUsed', finalModelUsed || 'unknown');
            return { message: message || { content: '' }, attemptedModels, finalModelUsed }
        });
    }

    // Create tool execution function with idempotency
    let toolCallCounter = 0
    const executeToolCall = async (toolName: string, args: Record<string, unknown>) => {
        toolCallCounter++
        const nodeId = `planner::${toolName}::call${toolCallCounter}`

        return withSpan('planner.tool_execution', { toolName, nodeId, runId }, async (span) => {
            return safeToolExecution(
                { runId, nodeId, input: args, log },
                () => toolExecutor(log).executeTool({ projectId, platformId, toolName, input: args, agentId, runId }),
            )
        });
    }

    const planner = new AgentPlanner(log, llmCall, executeToolCall, emitEvent, runId, toolNames)
    const result = await planner.execute(contextStr, inputString)

    return {
        output: result.finalOutput,
        attemptedModels: result.allAttemptedModels,
        finalModelUsed: result.finalModelUsed,
        routingDecision: params.routingDecision,
        reason: params.reason,
        estimatedCost: params.estimatedCost,
        routingHash: params.routingHash,
        planSteps: result.plan.steps.map(s => ({
            id: s.id,
            description: s.description,
            status: s.status,
            durationMs: s.durationMs,
        })),
    }
}

// ─── DIRECT MODE (Single-Pass — Original Behavior) ─────────────────────────

async function executeDirectMode(params: {
    runId: string; agentId: string; projectId: string; platformId: string
    compiledFlowVersionId: string; contextStr: string; inputString: string
    currentModel: string; tools: ToolDefinition[]; emitEvent: EmitEventFn
    log: FastifyBaseLogger; deterministicModelOverride?: string; simulate503?: boolean
    routingDecision?: string; reason?: string; estimatedCost?: number; routingHash?: string
}): Promise<{
    output: string; attemptedModels: string[]; finalModelUsed: string
    routingDecision?: string; reason?: string; estimatedCost?: number; routingHash?: string
}> {
    const { runId, projectId, platformId, contextStr, inputString, emitEvent, log } = params
    let { currentModel } = params

    await emitEvent(runId, 'execution_mode', { mode: 'DIRECT', description: 'Single-pass reasoning with tool calls' })

    const messages: Array<Record<string, unknown>> = [
        { role: 'system', content: contextStr },
        { role: 'user', content: inputString },
    ]

    await emitEvent(runId, 'llm_step', {
        step: 'Invoking AI with frozen context and compiled DAG snapshot',
        flowVersionId: params.compiledFlowVersionId,
    })

    let finalResponse = ''
    const allAttemptedModels: string[] = []

    // ─── Multi-turn agentic reasoning loop (max 5 iterations) ──────────────
    for (let iteration = 0; iteration < 5; iteration++) {
        const payload: Record<string, unknown> = {
            model: currentModel,
            messages,
            tools: params.tools.length > 0 ? params.tools : undefined,
        }

        if (params.simulate503 && iteration === 0) {
            payload.simulate503 = true
        }

        const { message: msg, attemptedModels, finalModelUsed: usedModel } = await withSpan(
            'direct.llm_call', 
            { model: currentModel, iteration, runId }, 
            async (span) => {
                const response = await openRouterService.chat(
                    payload as unknown as Parameters<typeof openRouterService.chat>[0],
                    undefined,
                    params.deterministicModelOverride,
                );
                span.setAttribute('finalModelUsed', response.finalModelUsed || 'unknown');
                return response;
            }
        );

        if (attemptedModels) allAttemptedModels.push(...attemptedModels)
        if (usedModel) currentModel = usedModel

        if (!msg) break

        if (msg.content) {
            finalResponse += msg.content + '\n'
            await emitEvent(runId, 'llm_step', { content: msg.content })
        }

        if (!msg.tool_calls || msg.tool_calls.length === 0) break

        messages.push(msg)

        for (const toolCall of msg.tool_calls) {
            const toolName = toolCall.function.name
            const nodeId = `${toolName}::iter${iteration}::${toolCall.id}`

            let parsedArgs: Record<string, unknown> = {}
            try {
                parsedArgs = JSON.parse(toolCall.function.arguments)
            } catch (err: unknown) {
                log.warn({ toolName }, '[Worker] AI returned invalid JSON for tool args')
                await emitEvent(runId, 'execution_error', { node: toolName, error: 'Invalid Tool Arguments JSON' })
                
                messages.push({
                    role: 'tool',
                    tool_call_id: toolCall.id,
                    content: `System Error: Invalid JSON arguments provided to tool. Expected valid JSON object.`,
                })
                continue; // Return error to LLM immediately so it can retry
            }

            await emitEvent(runId, 'tool_call', { tool: toolName, args: parsedArgs, nodeId })

            try {
                const result = await withSpan('direct.tool_execution', { toolName, nodeId, runId }, async () => {
                    return safeToolExecution(
                        { runId, nodeId, input: parsedArgs, log },
                        () => toolExecutor(log).executeTool({ projectId, platformId, toolName, input: parsedArgs, agentId, runId }),
                    )
                });

                const resultStr = typeof result === 'string' ? result : JSON.stringify(result)
                await emitEvent(runId, 'tool_result', { tool: toolName, result: resultStr, fromCache: false })

                messages.push({
                    role: 'tool',
                    tool_call_id: toolCall.id,
                    content: resultStr,
                })
            } catch (toolError: unknown) {
                const errMsg = toolError instanceof Error ? toolError.message : String(toolError)
                await emitEvent(runId, 'execution_error', { node: toolName, error: errMsg })
                throw new Error(`[Worker] Tool "${toolName}" permanently failed: ${errMsg}`)
            }
        }
    }

    return {
        output: finalResponse.trim() || 'Execution completed without text output.',
        attemptedModels: Array.from(new Set(allAttemptedModels)),
        finalModelUsed: currentModel,
        routingDecision: params.routingDecision,
        reason: params.reason,
        estimatedCost: params.estimatedCost,
        routingHash: params.routingHash,
    }
}
