import { getPrismaClient } from '../lib/prisma/prisma-service'
import { NeotrixAgent, NeotrixChatSession, NeotrixChatMessage, ntId, ExecutionType, RunEnvironment, ProgressUpdateType, FlowOperationType, FlowActionType, FlowTriggerType, NtEdition, WebsocketClientEvent } from '@neotrix/shared'
import { websocketService } from '../core/websockets.service'
import { flowService } from '../flows/flow/flow.service'
import { flowVersionService } from '../flows/flow-version/flow-version.service'
import { flowRunService } from '../flows/flow-run/flow-run-service'
import { projectService } from '../project/project-service'
import { pieceMetadataService } from '../pieces/metadata/piece-metadata-service'
import { resolveAIProvider, createAIClient } from './resolve-ai-provider'
import { FastifyBaseLogger } from 'fastify'
import { buildOpenRouterTools } from './capability-schemas'
import { toolExecutor } from './tool-executor'
import { agentVersionService } from './agent-version.service'
import { compileAgentDag } from './agent-dag-compiler'
import { agentExecutionQueue } from './agent-execution-queue'
import { agentPubSub } from './agent-pubsub'

export const neotrixService = (log: FastifyBaseLogger) => {
    const prisma = getPrismaClient();

    return {
    async createAgent({
        projectId, flowId, name, description, role, status, systemPrompt, skills, model, temperature, avatarUrl 
    }: {
        projectId: string, flowId?: string, name: string, description?: string,
        role?: string, status?: string, systemPrompt?: string, skills?: string[],
        model?: string, temperature?: number, avatarUrl?: string
    }): Promise<NeotrixAgent> {
        let internalFlowId = flowId
        
        if (!internalFlowId) {
            const flow = await flowService(log).create({
                projectId,
                request: {
                    displayName: name,
                    projectId,
                    metadata: {
                        description,
                    },
                }
            })
            internalFlowId = flow.id

            // Initialize Agent Intelligence Layers (Think -> Execute)
            const flowVersionServiceInstance = flowVersionService(log)
            const platformId = await projectService.getPlatformId(projectId)

            // 1. Think Layer: OpenAI "Ask ChatGPT"
            // We use the default 'trigger' as parent
            let flowVersion = await flowVersionServiceInstance.applyOperation({
                projectId,
                userId: 'system', 
                platformId,
                flowVersion: flow.version,
                userOperation: {
                    type: FlowOperationType.ADD_ACTION,
                    request: {
                        parentStep: 'trigger',
                        action: {
                            type: FlowActionType.PIECE,
                            name: 'think_layer',
                            displayName: 'Think (AI Reasoning)',
                            valid: true,
                            settings: {
                                pieceName: '@neotrix/piece-openai',
                                pieceVersion: '0.7.1',
                                actionName: 'ask_chatgpt',
                                input: {
                                    model: 'gpt-4o',
                                    prompt: 'You are an autonomous agent. Analyze the input and decide on the next steps.',
                                    roles: [{ role: 'user', content: '{{trigger.body}}' }] // Bind trigger body to user prompt
                                },
                                propertySettings: {}
                            }
                        }
                    }
                }
            })

            // 2. Execute Layer: Code Action
            // Takes output from Think layer
            await flowVersionServiceInstance.applyOperation({
                projectId,
                userId: 'system',
                platformId,
                flowVersion: flowVersion,
                userOperation: {
                    type: FlowOperationType.ADD_ACTION,
                    request: {
                        parentStep: 'think_layer',
                        action: {
                            type: FlowActionType.CODE,
                            name: 'execute_layer',
                            displayName: 'Execute (Action)',
                            valid: true,
                            settings: {
                                sourceCode: {
                                    code: `
export const code = async (inputs) => {
    // This is the execution layer
    // inputs.plan contains the AI's reasoning
    console.log("Executing plan:", inputs.plan);
    return { status: "executed", plan: inputs.plan };
};
`,
                                    packageJson: '{}'
                                },
                                input: {
                                    plan: '{{think_layer}}'
                                }
                            }
                        }
                    }
                }
            })
        }

        const agent = {
            id: ntId(),
            projectId,
            internalFlowId,
            name,
            description,
            role,
            status: status ?? 'ACTIVE',
            systemPrompt,
            skills: skills ?? [],
            model: model ?? 'openai/gpt-4o-mini',
            temperature: temperature ?? 0.7,
            avatarUrl,
            lastActiveAt: new Date().toISOString(),
            created: new Date().toISOString(),
            updated: new Date().toISOString(),
        } as NeotrixAgent
        return await prisma.aIAgent.create({ data: agent as any })
    },

    async listAgents({ projectId }: { projectId: string }): Promise<NeotrixAgent[]> {
        return await prisma.aIAgent.findMany({ where: { projectId } })
    },

    async getAgent({ projectId, agentId }: { projectId: string, agentId: string }): Promise<NeotrixAgent> {
        return await prisma.aIAgent.findFirstOrThrow({ where: { id: agentId, projectId } as any })
    },

    async updateAgent({ projectId, agentId, update, currentUpdatedAt, source = 'system' }: { projectId: string, agentId: string, update: Partial<NeotrixAgent>, currentUpdatedAt?: string, source?: 'user' | 'ai' | 'system' }): Promise<NeotrixAgent> {
        const existing = await prisma.aIAgent.findFirstOrThrow({ where: { id: agentId, projectId } as any })

        if (currentUpdatedAt && new Date(existing.updated).getTime() > new Date(currentUpdatedAt).getTime()) {
            throw new Error(`Conflict: Agent was updated by someone else since you last fetched it.`)
        }

        await neotrixAgentRepo.update(
            { id: agentId, projectId },
            { ...update, updated: new Date().toISOString() }
        )
        const updatedAgent = await prisma.aIAgent.findFirstOrThrow({ where: { id: agentId, projectId } as any })

        // ─── PHASE 8: DETERMINISTIC DAG COMPILATION ───
        try {
            const { compiledFlowVersionId, compiledFlowHash, skipped } = await compileAgentDag({
                agent: updatedAgent,
                projectId,
                log
            })

            if (!skipped) {
                await neotrixAgentRepo.update(
                    { id: agentId, projectId },
                    { 
                        compiledFlowVersionId: compiledFlowVersionId ?? undefined, 
                        compiledFlowHash: compiledFlowHash ?? undefined 
        } as Partial<NeotrixAgent>
                )
                // Overwrite the local object to match before snapshot
                updatedAgent.compiledFlowVersionId = compiledFlowVersionId!;
                updatedAgent.compiledFlowHash = compiledFlowHash!;
            }
        } catch (e: unknown) {
             // DAG Compilation failure (e.g. invalid skill) must halt
             throw new Error(`DAG Compilation Failed: ${e instanceof Error ? e.message : String(e)}`);
        }

        // Write version snapshot asynchronously
        agentVersionService(log).writeVersion({
            agentId,
            patch: update as Record<string, unknown>,
            snapshotAfter: updatedAgent as unknown as Record<string, unknown>,
            source,
        }).catch(e => log.error(e, 'Failed to write agent version snapshot'))

        return updatedAgent
    },

    async triggerAgent({ projectId, agentId, input }: { projectId: string, agentId: string, input: any }) {
        const agent = await prisma.aIAgent.findFirstOrThrow({ where: { id: agentId, projectId } as any })
        const flow = await flowService(log).getOnePopulatedOrThrow({ id: agent.internalFlowId, projectId })
        const platformId = await projectService.getPlatformId(projectId)
        
        return await flowRunService(log).start({
            projectId,
            flowId: agent.internalFlowId,
            flowVersionId: flow.version.id,
            platformId,
            payload: input,
            environment: RunEnvironment.PRODUCTION,
            executionType: ExecutionType.BEGIN,
            progressUpdateType: ProgressUpdateType.NONE,
            executeTrigger: false,
            synchronousHandlerId: undefined,
            httpRequestId: undefined,
            failParentOnFailure: true,
        })
    },

    async createTask({ projectId, agentId, title, description, priority, dueDate, inputData }: { projectId: string, agentId: string, title: string, description?: string, priority: 'LOW' | 'MEDIUM' | 'HIGH', dueDate?: string, inputData?: any }) {
        const newTask = await neotrixTaskRepo.save({
            id: ntId(),
            projectId,
            agentId,
            title,
            description,
            priority,
            dueDate,
            inputData,
            status: 'TODO',
            created: new Date().toISOString(),
            updated: new Date().toISOString(),
        });
        websocketService.to(projectId).emit(WebsocketClientEvent.AGENT_TASK_CREATED, newTask);
        return newTask;
    },

    async updateTask({ projectId, taskId, status, title, description, priority, inputData, outputData, linkedRunId }: { projectId: string, taskId: string, status?: 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED' | 'CANCELED' | 'TODO', title?: string, description?: string, priority?: 'LOW' | 'MEDIUM' | 'HIGH', inputData?: any, outputData?: any, linkedRunId?: string }) {
        const task = await prisma.agentTask.findFirstOrThrow({ where: { id: taskId, projectId } as any });
        
        // --- PHASE 10: AUTONOMOUS TASK ORCHESTRATION ---
        let finalRunId = linkedRunId;
        if (status === 'IN_PROGRESS' && task.status !== 'IN_PROGRESS' && task.agentId) {
            try {
                const agent = await prisma.aIAgent.findFirstOrThrow({ where: { id: task.agentId, projectId } as any })
                await prisma.aIAgent.updateMany({ where: { id: agent.id }, data: { lastActiveAt: new Date().toISOString() } as any })
                
                finalRunId = await agentExecutionQueue(log).enqueueRun({
                    agent,
                    projectId,
                    input: { 
                        taskTitle: title || task.title, 
                        taskDescription: description || task.description, 
                        ...inputData 
                    },
                })
                log.info({ finalRunId, taskId }, '[TaskEngine] Enqueued autonomous task execution via state transition');
            } catch(e: any) {
                log.error({ err: e.message }, '[TaskEngine] Failed to enqueue execution job during IN_PROGRESS transition');
            }
        }

        await neotrixTaskRepo.update({ id: taskId }, {
            ...(status !== undefined && { status }),
            ...(title !== undefined && { title }),
            ...(description !== undefined && { description }),
            ...(priority !== undefined && { priority }),
            ...(inputData !== undefined && { inputData }),
            ...(outputData !== undefined && { outputData }),
            ...(finalRunId !== undefined && { linkedRunId: finalRunId }),
            updated: new Date().toISOString(),
        });
        const updatedTask = await prisma.agentTask.findFirstOrThrow({ where: { id: taskId, projectId } as any });
        websocketService.to(projectId).emit(WebsocketClientEvent.AGENT_TASK_UPDATED, updatedTask);
        return updatedTask;
    },

    async listTasks({ projectId, agentId }: { projectId: string, agentId: string }) {
        return await prisma.agentTask.findMany({ where: { projectId, agentId }, orderBy: { created: 'DESC' } as any });
    },

    async deleteTask({ projectId, taskId }: { projectId: string, taskId: string }) {
        const task = await prisma.agentTask.findFirstOrThrow({ where: { id: taskId, projectId } as any });
        await prisma.agentTask.deleteMany({ where: { id: taskId, projectId } });
        
        await neotrixActivityRepo.save({
            id: ntId(),
            projectId,
            agentId: task.agentId,
            type: 'TASK_DELETE',
            details: { taskId: task.id, title: task.title },
            created: new Date().toISOString(),
            updated: new Date().toISOString()
        });
        return { success: true };
    },

    async listActivities({ projectId, agentId }: { projectId: string, agentId: string }) {
        return await prisma.agentActivityLog.findMany({ where: { projectId, agentId }, orderBy: { created: 'DESC' } as any, take: 50 });
    },

    // --- Global activity feed (dashboard) --- always scoped to projectId, never cross-project ---
    async listAllActivities({ projectId, limit = 20 }: { projectId: string, limit?: number }) {
        return await prisma.agentActivityLog.findMany({ where: { projectId }, orderBy: { created: 'DESC' } as any, take: Math.min(limit, 100), });
    },

    async chat({ projectId, userId, sessionId, message, flowId, agentId, memoryContext }: { projectId: string, userId: string, sessionId?: string, message: string, flowId?: string, agentId?: string, memoryContext?: string }) {
        let session: NeotrixChatSession
        
        // 1. Get or Create Session
        if (sessionId) {
            session = await prisma.conversation.findFirstOrThrow({ where: { id: sessionId, projectId } as any })
        } else {
            session = await neotrixChatSessionRepo.save({
                id: ntId(),
                projectId,
                userId,
                title: message.slice(0, 50),
                created: new Date().toISOString(),
                updated: new Date().toISOString(),
            })
        }

        // 2. Save User Message
        const userMsg = await neotrixChatMessageRepo.save({
            id: ntId(),
            sessionId: session.id,
            role: 'user',
            content: message,
            created: new Date().toISOString(),
        })

        // ─── PHASE 8: DELEGATE TO DISTRIBUTED EXECUTION QUEUE ───
        if (agentId) {
            try {
                const agent = await prisma.aIAgent.findFirstOrThrow({ where: { id: agentId, projectId } as any })
                await prisma.aIAgent.updateMany({ where: { id: agent.id }, data: { lastActiveAt: new Date().toISOString() } as any })

                const runId = await agentExecutionQueue(log).enqueueRun({
                    agent,
                    projectId,
                    input: { message },
                    sessionId: session.id,
                })

                log.info({ runId }, '[NeotrixChat] BullMQ job enqueued.')
                return {
                    sessionId: session.id,
                    userMessage: userMsg,
                    runId,
                }
            } catch (err: any) {
                log.error({ err, agentId }, '[NeotrixChat] Failed to enqueue execution job')
                return {
                    sessionId: session.id,
                    userMessage: userMsg,
                    error: `Execution queue error: ${err.message}`,
                }
            }
        }

        // Non-agent chat: still supported via direct AI call (legacy copilot usage)
        const platformId = await projectService.getPlatformId(projectId)
        let provider
        try {
            provider = await resolveAIProvider(platformId, log)
        } catch (e: any) {
            return {
                sessionId: session.id,
                userMessage: userMsg,
                error: 'AI Services currently unavailable. Configure an AI provider or set NT_OPENROUTER_API_KEY.',
            }
        }

        const openai = await createAIClient(provider)
        const history = await prisma.message.findMany({ where: { sessionId: session.id }, orderBy: { created: 'ASC' } as any, take: 20, })
        const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
            { role: 'system', content: 'You are Neotrix AI, an elite enterprise agent architect.' },
            ...history.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
        ]

        const stream = await openai.chat.completions.create({
            model: provider.model,
            messages,
            stream: true,
        })

        return {
            sessionId: session.id,
            userMessage: userMsg,
            stream,
        }
    },

    async generateWorkflow({ projectId, userId, prompt }: { projectId: string, userId: string, prompt: string }): Promise<{
        flowId: string
        displayName: string
        nodeCount: number
        integrations: string[]
    }> {
        const platformId = await projectService.getPlatformId(projectId)

        // Resolve AI Provider (shared routing: OpenAI > Anthropic > Google > OpenRouter)
        const provider = await resolveAIProvider(platformId, log)
        const { providerUsed, model } = provider

        log.info({ providerUsed, model }, '[NCE] Generating workflow from prompt - Pass 1: Integration Planning')

        const openai = await createAIClient(provider)

        // --- 1. Fetch lightweight list of all 550+ integrations --
        const allPiecesRaw = await pieceMetadataService(log).list({
            release: '0.0.0', 
            includeHidden: false,
            edition: NtEdition.ENTERPRISE,
            platformId,
        })
        const availableIntegrations = allPiecesRaw.map(p => ({
            name: p.name.replace('@neotrix/piece-', ''),
            package: p.name,
            description: p.description
        }))

        // --- Phase 2: Deterministic Semantic Capability Ranking ---
        // Replaces brittle LLM Pass 1 integration picking with deterministic ranking
        const { CapabilityRanker } = await import('./capability-ranker')
        const ranker = new CapabilityRanker(log)
        
        const rankedCaps = await ranker.rankCapabilities(prompt, availableIntegrations, 5)
        const requiredApps = rankedCaps.map(r => r.appName)
        
        log.info({ requiredApps }, '[NCE] Semantic Capability Ranking complete: fetched focused schema context')

        // Fetch exact schemas for top ranked apps
        const selectedPiecesContext = allPiecesRaw
            .filter(p => requiredApps.includes(p.name.replace('@neotrix/piece-', '')))
            .map(p => ({
                appName: p.name,
                triggers: p.triggers || {},
                actions: p.actions || {}
            }))

        // --- 2. Build the NCE System Prompt ---
        const systemPrompt = `
You are the Neotrix Workflow Engine. Convert user intent into workflow JSON.
You MUST securely map any API keys or credentials the user provided directly into the action configurations.

RESPOND ONLY WITH VALID JSON. NO TEXT. NO EXPLANATION. NO MARKDOWN.

Output format:
{
  "name": "Short descriptive workflow name",
  "description": "One sentence description",
  "nodes": [
    {
      "id": "node_1",
      "type": "trigger",
      "label": "Trigger name",
      "service": "@neotrix/piece-webhook",
      "actionName": "catch_request",
      "config": {}
    },
    {
      "id": "node_2", 
      "type": "action",
      "label": "Action name",
      "service": "@neotrix/piece-slack",
      "actionName": "send_channel_message",
      "config": {
        "channel": "general",
        "text": "Hello world"
      }
    }
  ],
  "edges": [
    { "id": "e1", "source": "node_1", "target": "node_2" }
  ]
}

Available Apps and Schemas (USE EXACT ACTION/TRIGGER NAMES AND MATCH CONFIG TO PARAMETERS):
${JSON.stringify(selectedPiecesContext, null, 2)}

Rules:
- Always include exactly one trigger node as the first node
- The 'service' field MUST exactly match the package name (e.g. '@neotrix/piece-slack')
- The 'actionName' field MUST match the key of the action/trigger in the schema.
- Automatically inject missing required settings if obvious mappings exist.
- Never mention OpenAI in any field value if not explicitly requested.
`

        // --- 3. Call AI with retry logic ---
        let workflowPlan: any = null
        let lastError = ''

        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                const userPrompt = attempt === 1
                    ? prompt
                    : `${prompt}\n\nIMPORTANT: Your previous response was not valid JSON. You MUST respond with ONLY a JSON object, no other text.`

                const completion = await openai.chat.completions.create({
                    model,
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: userPrompt },
                    ],
                    temperature: 0.3,
                })

                const responseText = completion.choices[0]?.message?.content?.trim() || ''
                
                // Track token usage
                const usage = completion.usage
                const totalTokens = usage?.total_tokens || 0
                log.info({ 
                    attempt, 
                    responseLength: responseText.length, 
                    providerUsed,
                    model: provider.model,
                    tokensUsed: totalTokens,
                    promptTokens: usage?.prompt_tokens || 0,
                    completionTokens: usage?.completion_tokens || 0
                }, '[NCE] AI response received and tokens tracked')

                // Extract JSON from response (handle markdown fences if model wraps it)
                let jsonText = responseText
                const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/)
                if (jsonMatch) {
                    jsonText = jsonMatch[1].trim()
                }
                const rawJsonMatch = jsonText.match(/\{[\s\S]*\}/)
                if (rawJsonMatch) {
                    jsonText = rawJsonMatch[0]
                }

                workflowPlan = JSON.parse(jsonText)

                if (!workflowPlan.nodes || !Array.isArray(workflowPlan.nodes)) {
                    throw new Error('Response missing required fields: nodes array')
                }

                break 
            } catch (e: any) {
                lastError = e.message
                log.warn({ attempt, error: lastError }, '[NCE] Generation attempt failed')
                if (attempt === 3) {
                    log.error({ error: lastError, prompt }, '[NCE] All generation attempts failed')
                }
            }
        }

        if (!workflowPlan) {
            log.warn('[NCE] Using fallback workflow plan after all retries failed')
            workflowPlan = {
                name: `AI Flow: ${prompt.slice(0, 40)}`,
                description: `Created from: ${prompt}`,
                nodes: [
                    { id: 'node_1', type: 'trigger', service: '@neotrix/piece-webhook', actionName: 'catch_request', label: 'Webhook Trigger', config: {} }
                ],
                edges: []
            }
        }

        const displayName = workflowPlan.name || `AI Flow: ${prompt.slice(0, 40)}`
        const flow = await flowService(log).create({
            projectId,
            request: {
                displayName,
                projectId,
                metadata: {
                    description: workflowPlan.description || prompt,
                    source: 'ai_generated',
                    services: workflowPlan.nodes.map((n: any) => n.service).filter(Boolean)
                },
            },
        })

        const flowVersionServiceInstance = flowVersionService(log)
        let flowVersion = flow.version

        const triggerNode = workflowPlan.nodes.find((n: any) => n.type === 'trigger') || workflowPlan.nodes[0]
        const actionNodes = workflowPlan.nodes.filter((n: any) => n.id !== triggerNode?.id)

        // --- 6. Update the trigger ---
        if (triggerNode) {
            const pieceName = triggerNode.service || '@neotrix/piece-webhook'
            const triggerName = triggerNode.actionName || 'catch_request'
            try {
                flowVersion = await flowVersionServiceInstance.applyOperation({
                    projectId,
                    userId,
                    platformId,
                    flowVersion,
                    userOperation: {
                        type: FlowOperationType.UPDATE_TRIGGER,
                        request: {
                            type: FlowTriggerType.PIECE,
                            name: 'trigger',
                            displayName: triggerNode.label || 'Trigger',
                            valid: true,
                            settings: {
                                pieceName,
                                pieceVersion: '~0.0.1',
                                triggerName,
                                input: triggerNode.config || {},
                                propertySettings: {},
                            },
                        },
                    },
                })
            } catch (triggerError: any) {
                log.warn({ error: triggerError.message, pieceName }, '[NCE] Failed to set trigger, using default')
            }
        }

        // --- 7. Apply each action node sequentially ---
        let parentStep = 'trigger'
        let nodeCount = 1

        for (const action of actionNodes) {
            const pieceName = action.service || '@neotrix/piece-http'
            const actionName = action.actionName || 'send_request'
            const stepName = `step_${nodeCount}`

            try {
                flowVersion = await flowVersionServiceInstance.applyOperation({
                    projectId,
                    userId,
                    platformId,
                    flowVersion,
                    userOperation: {
                        type: FlowOperationType.ADD_ACTION,
                        request: {
                            parentStep,
                            action: {
                                type: FlowActionType.PIECE,
                                name: stepName,
                                displayName: action.label || 'Action',
                                valid: true,
                                settings: {
                                    pieceName,
                                    pieceVersion: '~0.0.1',
                                    actionName,
                                    input: action.config || {},
                                    propertySettings: {},
                                    errorHandlingOptions: {},
                                },
                            },
                        },
                    },
                })

                parentStep = stepName
                nodeCount++
            } catch (actionError: any) {
                log.warn({ error: actionError.message, stepName, pieceName }, '[NCE] Failed to add action, skipping')
            }
        }

        const integrations = workflowPlan.nodes.map((n: any) => n.service).filter(Boolean)
        log.info({ flowId: flow.id, displayName, nodeCount, integrations, providerUsed }, '[NCE] Workflow generated successfully')

        return {
            flowId: flow.id,
            displayName,
            nodeCount,
            integrations,
        }
    },

    // ── AI Assistant: Suggest Nodes ────────────────────────
    async suggestNodes({ projectId, workflowId }: { projectId: string, workflowId: string }): Promise<{
        suggestions: Array<{ pieceName: string, displayName: string, reason: string }>
    }> {
        const flow = await flowService(log).getOnePopulatedOrThrow({ id: workflowId, projectId })
        const platformId = await projectService.getPlatformId(projectId)
        const provider = await resolveAIProvider(platformId, log)
        const openai = await createAIClient(provider)

        const prompt = `Given this workflow JSON, suggest 2-4 useful next steps (nodes) that would enhance it.
Return JSON array: [{ "pieceName": "...", "displayName": "...", "reason": "..." }]
Only return the JSON array, no markdown.

Workflow:
${JSON.stringify(flow.version, null, 2).slice(0, 4000)}`

        const completion = await openai.chat.completions.create({
            model: provider.model,
            messages: [
                { role: 'system', content: 'You are the Neotrix AI assistant. Output only valid JSON.' },
                { role: 'user', content: prompt },
            ],
            temperature: 0.3,
        })

        const raw = completion.choices[0]?.message?.content || '[]'
        let suggestions: Array<{ pieceName: string, displayName: string, reason: string }> = []
        try {
            suggestions = JSON.parse(raw.replace(/```json\n?|```/g, '').trim())
        } catch {
            log.warn({ raw }, '[NCE] Failed to parse suggest-nodes AI response')
        }

        log.info({ workflowId, suggestionsCount: suggestions.length, provider: provider.providerUsed }, '[NCE] suggestNodes complete')
        return { suggestions }
    },

    // ── AI Assistant: Debug Workflow ────────────────────────
    async debugWorkflow({ projectId, workflowId, errorMessage }: { projectId: string, workflowId: string, errorMessage?: string }): Promise<{
        diagnosis: string
        suggestedFixes: string[]
    }> {
        const flow = await flowService(log).getOnePopulatedOrThrow({ id: workflowId, projectId })
        const platformId = await projectService.getPlatformId(projectId)
        const provider = await resolveAIProvider(platformId, log)
        const openai = await createAIClient(provider)

        const prompt = `Analyze this workflow for errors and issues. The user reports: "${errorMessage || 'Unknown error'}"
Return JSON: { "diagnosis": "...", "suggestedFixes": ["fix1", "fix2"] }
Only return valid JSON, no markdown.

Workflow:
${JSON.stringify(flow.version, null, 2).slice(0, 4000)}`

        const completion = await openai.chat.completions.create({
            model: provider.model,
            messages: [
                { role: 'system', content: 'You are a workflow debugging expert. Output only valid JSON.' },
                { role: 'user', content: prompt },
            ],
            temperature: 0.2,
        })

        const raw = completion.choices[0]?.message?.content || '{}'
        let result = { diagnosis: 'Unable to analyze', suggestedFixes: [] as string[] }
        try {
            result = JSON.parse(raw.replace(/```json\n?|```/g, '').trim())
        } catch {
            log.warn({ raw }, '[NCE] Failed to parse debug-workflow AI response')
        }

        log.info({ workflowId, provider: provider.providerUsed }, '[NCE] debugWorkflow complete')
        return result
    },

    // ── AI Assistant: Explain Node ────────────────────────
    async explainNode({ projectId, workflowId, nodeId }: { projectId: string, workflowId: string, nodeId: string }): Promise<{
        explanation: string
        inputs: string[]
        outputs: string[]
    }> {
        const flow = await flowService(log).getOnePopulatedOrThrow({ id: workflowId, projectId })
        const platformId = await projectService.getPlatformId(projectId)
        const provider = await resolveAIProvider(platformId, log)
        const openai = await createAIClient(provider)

        // Extract the specific node from the flow version
        const flowStr = JSON.stringify(flow.version, null, 2)
        const prompt = `Explain the node with name/id "${nodeId}" in this workflow in plain English.
Return JSON: { "explanation": "...", "inputs": ["input1", ...], "outputs": ["output1", ...] }
Only return valid JSON, no markdown.

Workflow:
${flowStr.slice(0, 4000)}`

        const completion = await openai.chat.completions.create({
            model: provider.model,
            messages: [
                { role: 'system', content: 'You are a workflow documentation expert. Output only valid JSON.' },
                { role: 'user', content: prompt },
            ],
            temperature: 0.2,
        })

        const raw = completion.choices[0]?.message?.content || '{}'
        let result = { explanation: 'Unable to explain', inputs: [] as string[], outputs: [] as string[] }
        try {
            result = JSON.parse(raw.replace(/```json\n?|```/g, '').trim())
        } catch {
            log.warn({ raw }, '[NCE] Failed to parse explain-node AI response')
        }

        log.info({ workflowId, nodeId, provider: provider.providerUsed }, '[NCE] explainNode complete')
        return result
    },

    // ── Trigger a workflow run via BullMQ job queue ───────────────────────────
    async triggerWorkflow({
        projectId, userId, workflowId, triggerData,
    }: {
        projectId: string;
        userId: string;
        workflowId: string;
        triggerData: unknown;
    }): Promise<{ runId: string; status: string }> {
        const platformId = await projectService.getPlatformId(projectId)

        // Get the agent that owns this flow to get the correct flowId
        const agent = await prisma.aIAgent.findFirst({ where: { internalFlowId: workflowId, projectId } as any })
        const flowId = agent?.internalFlowId ?? workflowId

        const run = await flowRunService(log).start({
            projectId,
            flowId,
            flowVersionId: workflowId,
            platformId,
            payload: triggerData as Record<string, unknown>,
            synchronousHandlerId: undefined,
            httpRequestId: undefined,
            failParentOnFailure: false,
            executeTrigger: false,
            environment: RunEnvironment.PRODUCTION,
            executionType: ExecutionType.BEGIN,
            progressUpdateType: ProgressUpdateType.NONE,
        })

        await neotrixActivityRepo.save(neotrixActivityRepo.create({
            projectId,
            agentId: userId,
            type: 'TOOL_CALL',
            details: { workflowId, userId, action: 'WORKFLOW_TRIGGERED' },
        }))

        return { runId: run.id, status: run.status }
    },

    // ── Fetch a single run's status and logs ──────────────────────────────────
    async getWorkflowRun({ projectId, runId }: { projectId: string; runId: string }) {
        const run = await flowRunService(log).getOne({ id: runId, projectId })
        return run
    },

    // ── List workflows for an agent (with recent runs) ─────────────────────────
    async listWorkflows({ projectId, agentId }: { projectId: string; agentId: string }) {
        const agent = await prisma.aIAgent.findFirst({ where: { id: agentId, projectId } as any })
        if (!agent?.internalFlowId) return { data: [] }

        const flow = await flowService(log).getOne({ id: agent.internalFlowId, projectId })
        if (!flow) return { data: [] }

        const runs = await flowRunService(log).list({
            projectId,
            flowId: agent.internalFlowId,
            cursor: null as string | null,
            limit: 10,
            status: [],
        })

        const flowAny = flow as { version?: { displayName?: string }; displayName?: string; status: string }
        return {
            data: [{
                id: flow.id,
                name: flowAny.version?.displayName ?? flowAny.displayName ?? 'Untitled Workflow',
                isActive: flow.status === 'ENABLED',
                recentRuns: (runs as { data: unknown[] }).data || [],
            }]
        }
    },

    // ── Dashboard: Get stats ──────────────────────────────────────────────────
    async getDashboardStats({ projectId }: { projectId: string }) {
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        const todayIso = today.toISOString();
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

        const activeAgentsPromise = prisma.aIAgent.count({ where: { projectId, status: 'ACTIVE' } as any });
        const totalAgentsPromise = prisma.aIAgent.count({ where: { projectId } as any });
        
        const tasksTodayPromise = prisma.agentTask.count({ where: { projectId, created: { gte: todayIso } } });

        const tasksTotalPromise = prisma.agentTask.count({ where: { projectId } as any });

        const messagesTodayPromise = prisma.message.count({ where: { role: 'assistant', created: { gte: todayIso } } });

        const workflowsTodayPromise = prisma.agentRun.count({ where: { projectId, created: { gte: todayIso } } });

        const totalRunsPromise = prisma.agentRun.count({ where: { projectId: projectId } as unknown as Partial<NeotrixAgentRunEntity> as any });

        const failedRunsPromise = prisma.agentRun.count({ where: { projectId: projectId, status: 'FAILED' } as unknown as Partial<NeotrixAgentRunEntity> as any });

        const recentRunsPromise = prisma.agentRun.findMany({ where: { projectId: projectId } as unknown as Partial<NeotrixAgentRunEntity>, orderBy: { created: 'DESC' } as { created: 'DESC' } as any, take: 5, });

        const [activeAgents, totalAgents, tasksToday, tasksTotal, messagesToday, workflowsToday, totalRuns, failedRuns, recentRuns] = await Promise.all([
            activeAgentsPromise, totalAgentsPromise, tasksTodayPromise, tasksTotalPromise,
            messagesTodayPromise, workflowsTodayPromise, totalRunsPromise, failedRunsPromise, recentRunsPromise
        ]);

        const successRate = totalRuns > 0 ? Math.round(((totalRuns - failedRuns) / totalRuns) * 100) : 100;
        const avgResponseTime = recentRuns.length > 0
            ? recentRuns.reduce((acc: number, run: any) => {
                const duration = run.completedAt && run.startedAt
                    ? new Date(run.completedAt).getTime() - new Date(run.startedAt).getTime()
                    : 0;
                return acc + duration;
            }, 0) / recentRuns.length
            : 0;

        return {
            activeAgents,
            totalAgents,
            tasksToday,
            tasksTotal,
            messagesToday,
            workflowsToday,
            integrationsConnected: 0,
            totalRuns,
            failedRuns,
            successRate,
            avgResponseTime,
        };
    },

    async askHumanForInput({
        projectId,
        agentId,
        runId,
        question,
        options,
        requiresApproval,
    }: {
        projectId: string
        agentId: string
        runId?: string
        question: string
        options?: string[]
        requiresApproval?: boolean
    }) {
        if (!runId) return { success: false, error: 'runId is required to ask for human input' }
        const run = await prisma.agentRun.findFirst({ where: { id: runId, agentId } as any })
        if (!run) return { success: false, error: 'Run not found' }

        const { WorkflowStateMachine } = await import('./workflow-state-machine')
        const sm = WorkflowStateMachine.fromJSON({ status: run.status as 'PENDING' | 'RUNNING' | 'WAITING_FOR_INPUT' | 'COMPLETED' | 'FAILED' | 'EXPIRED' | 'CANCELLED', transitions: (run as { transitions?: unknown[] }).transitions || [] }, log)

        if (sm.canTransitionTo('WAITING_FOR_INPUT')) {
            sm.transition('WAITING_FOR_INPUT', agentId, `Agent requested input: ${question}`)
            
            const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24h default expiry for HITL
            
            await neotrixAgentRunRepo.update({ id: runId }, {
                status: 'WAITING_FOR_INPUT',
                waitingStepId: 'human_input_required',
                waitingPayload: { question, options, requiresApproval },
                metrics: {
                    ...(run.metrics || {}),
                    expiresAt,
                },
                updated: new Date().toISOString()
            } as Partial<NeotrixAgentRunEntity>)
            
            return { __hitl_paused: true, status: 'WAITING_FOR_INPUT', message: 'Execution paused. Awaiting human input.' }
        }

        return { success: false, error: 'Run is not in a valid state to wait for input.' }
    },

    async storeMemory({ projectId, agentId, key, data }: { projectId: string; agentId: string; key: string; data: string }) {
        const { distributedStore } = await import('../database/redis-connections')
        const cacheStore = await distributedStore
        // Redis-backed memory store for agent context persistence
        const memoryKey = `agent_memory:${projectId}:${agentId}:${key}`
        await cacheStore.put(memoryKey, JSON.stringify({ data, timestamp: new Date().toISOString() }))
        log.info({ agentId, key }, '[AgentMemory] Stored new memory context')
        return { success: true, key }
    },

    async retrieveMemory({ projectId, agentId, key }: { projectId: string; agentId: string; key: string }) {
        const { distributedStore } = await import('../database/redis-connections')
        const cacheStore = await distributedStore
        const memoryKey = `agent_memory:${projectId}:${agentId}:${key}`
        const memoryRaw = await cacheStore.get(memoryKey)
        if (!memoryRaw) return { success: false, data: null, message: 'Memory not found' }
        return { success: true, memory: JSON.parse(String(memoryRaw)) }
    },
}
}
