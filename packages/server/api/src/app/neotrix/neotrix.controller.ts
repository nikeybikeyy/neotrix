import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { FastifyRequest } from 'fastify'
import { Type } from '@sinclair/typebox'
import { ErrorCode, NeoTrixError, PrincipalType, WebsocketClientEvent } from '@neotrix/shared'
import { securityAccess } from '@neotrix/server-shared'
import { getPrismaClient } from '../lib/prisma/prisma-service'
import { requireWorkspaceAccess, verifyAgentOwnership } from '../lib/security/rbac'
import { neotrixService } from './neotrix.service'
import { openRouterService } from './openrouter.service'
import { agentExecutionQueue } from './agent-execution-queue'
import { agentPubSub } from './agent-pubsub'
import { agentMemoryService } from './agent-memory.service'


export const neotrixController: FastifyPluginAsyncTypebox = async (app) => {
    
    // Disconnect shared Prisma singleton on shutdown


    const { agentController } = await import('./controllers/agent.controller');
    await app.register(agentController);

    const { taskController } = await import('./controllers/task.controller');
    await app.register(taskController);

    const { crmController } = await import('./controllers/crm.controller');
    await app.register(crmController);

    const { conversationController } = await import('./controllers/conversation.controller');
    await app.register(conversationController);

    // â”€â”€â”€ SECURITY: Debug/verification endpoints removed (Phase A2) â”€â”€â”€
    // verify-idempotency, verify-fallback, verify-router moved to packages/tests-e2e/

    // /chat/message extracted to controllers/conversation.controller.ts

    // /agents routes extracted to controllers/agent.controller.ts

    // /tasks routes extracted to controllers/task.controller.ts

    // /agents/:id/activity extracted to controllers/agent.controller.ts

    // NCE: AI Workflow Generation Endpoint
    app.post('/generate', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
            rateLimit: {
                max: 20,
                timeWindow: '1 minute',
            },
        },
        schema: {
            body: Type.Object({
                prompt: Type.String(),
            }),
        },
    }, async (request, reply) => {
        const { prompt } = request.body

        // Set up SSE for progress streaming
        reply.raw.setHeader('Content-Type', 'text/event-stream')
        reply.raw.setHeader('Cache-Control', 'no-cache')
        reply.raw.setHeader('Connection', 'keep-alive')

        const sendProgress = (stage: string, message: string) => {
            reply.raw.write(`data: ${JSON.stringify({ type: 'progress', stage, message })}\n\n`)
        }

        try {
            sendProgress('analyzing', 'Understanding your intent...')

            // Small delay for UX â€” let the client render the first stage
            await new Promise(r => setTimeout(r, 300))
            sendProgress('planning', 'Planning flow architecture...')

            const result = await neotrixService(request.log).generateWorkflow({
                projectId: request.projectId!,
                userId: request.principal!.id,
                prompt,
            })

            sendProgress('generating', `Generated ${result.nodeCount} nodes...`)
            await new Promise(r => setTimeout(r, 200))
            sendProgress('ready', 'Workflow ready!')

            reply.raw.write(`data: ${JSON.stringify({ type: 'result', ...result })}\n\n`)
            reply.raw.write(`data: [DONE]\n\n`)
            reply.raw.end()
        } catch (error: unknown) {
            const msg = error instanceof Error ? error.message : String(error)
            request.log.error({ error: msg }, '[NCE] Generation endpoint error')
            reply.raw.write(`data: ${JSON.stringify({ type: 'error', message: error.message })}\n\n`)
            reply.raw.write(`data: [DONE]\n\n`)
            reply.raw.end()
        }
    })

    // /copilot/message extracted to controllers/conversation.controller.ts

    // NCE: AI Assistant â€” Suggest Nodes
    app.post('/suggest-nodes', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
            rateLimit: {
                max: 20,
                timeWindow: '1 minute',
            },
        },
        schema: {
            body: Type.Object({
                workflowId: Type.String(),
            }),
        },
    }, async (request) => {
        return neotrixService(request.log).suggestNodes({
            projectId: request.projectId!,
            workflowId: request.body.workflowId,
        })
    })

    // NCE: AI Assistant â€” Debug Workflow
    app.post('/debug-workflow', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
            rateLimit: {
                max: 20,
                timeWindow: '1 minute',
            },
        },
        schema: {
            body: Type.Object({
                workflowId: Type.String(),
                errorMessage: Type.Optional(Type.String()),
            }),
        },
    }, async (request) => {
        return neotrixService(request.log).debugWorkflow({
            projectId: request.projectId!,
            workflowId: request.body.workflowId,
            errorMessage: request.body.errorMessage,
        })
    })

    // NCE: AI Assistant â€” Explain Node
    app.post('/explain-node', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
            rateLimit: {
                max: 20,
                timeWindow: '1 minute',
            },
        },
        schema: {
            body: Type.Object({
                workflowId: Type.String(),
                nodeId: Type.String(),
            }),
        },
    }, async (request) => {
        return neotrixService(request.log).explainNode({
            projectId: request.projectId!,
            workflowId: request.body.workflowId,
            nodeId: request.body.nodeId,
        })
    })

    // â”€â”€â”€ Workflow Trigger: Queue a workflow run via BullMQ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    app.post('/workflows/:workflowId/trigger', {
        config: { security: securityAccess.project([PrincipalType.USER]), rateLimit: { max: 20, timeWindow: '1 minute' } },
        schema: {
            params: Type.Object({ workflowId: Type.String() }),
            body: Type.Unknown(),
        },
    }, async (request, reply) => {
        const result = await neotrixService(request.log).triggerWorkflow({
            projectId: request.projectId!,
            userId: request.principal!.id,
            workflowId: request.params.workflowId,
            triggerData: request.body || {},
        })
        return reply.status(202).send(result)
    })

    // â”€â”€â”€ Workflow Run: Fetch run logs/status â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    app.get('/workflows/runs/:runId', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: {
            params: Type.Object({ runId: Type.String() }),
        },
    }, async (request) => {
        return neotrixService(request.log).getWorkflowRun({
            projectId: request.projectId!,
            runId: request.params.runId,
        })
    })

    // â”€â”€â”€ Agent Workflows: List workflows for an agent â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    app.get('/agents/:id/workflows', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: {
            params: Type.Object({ id: Type.String() }),
        },
    }, async (request) => {
        return neotrixService(request.log).listWorkflows({
            projectId: request.projectId!,
            agentId: request.params.id,
        })
    })

    // â”€â”€ Dashboard: Get stats â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    app.get('/dashboard/stats', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
    }, async (request) => {
        const stats = await neotrixService(request.log).getDashboardStats({
            projectId: request.projectId!,
        })
        return { data: stats }
    })
    // â”€â”€ Dashboard: Agent Panels â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    app.get('/agents/:id/dashboard/panels', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: { params: Type.Object({ id: Type.String() }) },
    }, async (request) => {
        const prisma = getPrismaClient()
        return await prisma.agentDashboardPanel.findMany({
            where: { agentId: request.params.id },
            orderBy: { position: 'asc' }
        });
    })

    app.post('/agents/:id/dashboard/panels', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: {
            params: Type.Object({ id: Type.String() }),
            body: Type.Array(Type.Object({
                panelType: Type.String(),
                position: Type.Number(),
                colSpan: Type.Number(),
                rowSpan: Type.Number(),
                enabled: Type.Boolean(),
                config: Type.Optional(Type.Any())
            })),
        },
    }, async (request) => {
        const prisma = getPrismaClient()
        const operations = request.body.map((p) => prisma.agentDashboardPanel.upsert({
            where: { agentId_panelType: { agentId: request.params.id, panelType: p.panelType } },
            update: { position: p.position, colSpan: p.colSpan, rowSpan: p.rowSpan, enabled: p.enabled, config: p.config || {} },
            create: { agentId: request.params.id, panelType: p.panelType, position: p.position, colSpan: p.colSpan, rowSpan: p.rowSpan, enabled: p.enabled, config: p.config || {} }
        }));
        await prisma.$transaction(operations);
        return { success: true };
    })

    // â”€â”€ Dashboard: Agent Data â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    app.get('/agents/:id/dashboard/data', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: { params: Type.Object({ id: Type.String() }) },
    }, async (request) => {
        const prisma = getPrismaClient()
        const agentId = request.params.id;
        
        const [contacts, deals, activities, dailyBriefs] = await Promise.all([
            prisma.crmContact.findMany({ where: { agentId }, orderBy: { createdAt: 'desc' }, take: 20 }),
            prisma.crmDeal.findMany({ where: { agentId }, orderBy: { createdAt: 'desc' }, take: 10 }),
            prisma.crmActivity.findMany({ where: { agentId }, orderBy: { createdAt: 'desc' }, take: 10 }),
            prisma.dailyBrief.findMany({ where: { agentId }, orderBy: { date: 'desc' }, take: 7 })
        ]);

        return { contacts, deals, activities, activeTasks: [], dailyBriefs };
    })

    // â”€â”€ Dashboard: Agent Theme PATCH â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    app.patch('/agents/:id/dashboard/theme', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: {
            params: Type.Object({ id: Type.String() }),
            body: Type.Object({ theme: Type.String() })
        },
    }, async (request) => {
        const prisma = getPrismaClient()
        
        const agent = await prisma.aIAgent.findUnique({ where: { id: request.params.id } });
        if (!agent) throw new Error('Agent not found');
        
        const currentConfig = (agent.personalityConfig as Record<string, unknown>) || {};
        
        await prisma.aIAgent.update({
            where: { id: request.params.id },
            data: { personalityConfig: { ...currentConfig, theme: request.body.theme } } 
        });
        
        return { success: true };
    })

    // â”€â”€ Dashboard: Panel Initialization Fallback â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    app.post('/agents/:id/dashboard/init', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: { params: Type.Object({ id: Type.String() }) },
    }, async (request) => {
        const { assignPanelsToAgent } = await import('./dashboard-panels.service');
        await assignPanelsToAgent(request.params.id);
        return { success: true };
    })

    // CRM routes extracted to controllers/crm.controller.ts
    app.get('/stream', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
        },
    }, async (request, reply) => {
        reply.raw.setHeader('Content-Type', 'text/event-stream');
        reply.raw.setHeader('Cache-Control', 'no-cache');
        reply.raw.setHeader('Connection', 'keep-alive');
        reply.raw.write(`data: ${JSON.stringify({ type: 'connected', workspaceId: request.projectId, timestamp: Date.now() })}\n\n`);

        const interval = setInterval(() => {
            try {
                reply.raw.write(`data: ${JSON.stringify({ type: 'heartbeat', timestamp: Date.now() })}\n\n`);
            } catch {
                clearInterval(interval);
            }
        }, 30000);

        request.raw.on('close', () => {
            clearInterval(interval);
        });
    })

    // â”€â”€â”€ PHASE 14: Approvals Pending API â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    app.get('/approvals/pending', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
        },
    }, async (request) => {

        const { NeotrixAgentEntity } = await import('./entities/neotrix-agent.entity')
        const { NeotrixAgentRunEntity } = await import('./entities/neotrix-agent-run.entity')

        const agentRepo = getPrismaClient().aIAgent
        const runRepo = getPrismaClient().agentRun

        const agents = await agentRepo.findBy({ projectId: request.projectId! })
        const agentIds = agents.map(a => a.id)

        if (agentIds.length === 0) return []

        const runs = await runRepo.createQueryBuilder('run')
            .where('run.agentId IN (:...agentIds)', { agentIds })
            .andWhere('run.status = :status', { status: 'WAITING_FOR_INPUT' })
            .orderBy('run.updated', 'DESC')
            .getMany()

        return runs.map(run => ({
            ...run,
            agent: agents.find(a => a.id === run.agentId)
        }))
    })

    // â”€â”€â”€ PHASE 14: HITL Resume API â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    app.post('/runs/:runId/resume', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
            rateLimit: {
                max: 10,
                timeWindow: '1 minute',
            },
        },
        schema: {
            params: Type.Object({
                runId: Type.String(),
            }),
            body: Type.Object({
                decision: Type.Union([Type.Literal('approve'), Type.Literal('reject')]),
                payload: Type.Optional(Type.Record(Type.String(), Type.Unknown())),
                idempotencyKey: Type.String(),
            }),
        },
    }, async (request) => {
        const { resumeRun } = await import('./resume-api')
        return resumeRun({
            runId: request.params.runId,
            decision: request.body.decision,
            payload: request.body.payload as Record<string, unknown> | undefined,
            idempotencyKey: request.body.idempotencyKey,
            userId: request.principal.id,
            userIp: request.ip,
        }, request.log)
    })

    // â”€â”€â”€ PHASE 14: Cancel API â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    app.post('/runs/:runId/cancel', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
        },
        schema: {
            params: Type.Object({
                runId: Type.String(),
            }),
        },
    }, async (request) => {

        const { NeotrixAgentRunEntity } = await import('./entities/neotrix-agent-run.entity')
        const { WorkflowStateMachine, isValidRunStatus } = await import('./workflow-state-machine')

        const runRepo = getPrismaClient().agentRun
        const run = await runRepo.findFirst({ where: { id: request.params.runId } as any })
        if (!run) throw new NeoTrixError({ code: ErrorCode.ENTITY_NOT_FOUND, params: { message: 'Run not found' } })

        if (!isValidRunStatus(run.status)) {
            throw new Error(`[StateMachine] Invalid run status: "${run.status}"`)
        }
        
        const sm = WorkflowStateMachine.fromJSON({ status: run.status as 'RUNNING' }, request.log)

        if (!sm.canTransitionTo('CANCELLED')) {
            return { success: false, message: `Cannot cancel run in status: ${run.status}` }
        }

        sm.transition('CANCELLED', request.principal.id, 'User-initiated cancellation')

        await runRepo.update({ id: run.id }, {
            status: 'CANCELLED',
            completedAt: new Date().toISOString(),
            updated: new Date().toISOString(),
        })

        return { success: true, runId: run.id, newStatus: 'CANCELLED' }
    })

    // â”€â”€â”€ PHASE B5: Agent Runs List â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    app.get('/agents/:id/runs', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
        },
        schema: {
            params: Type.Object({ id: Type.String() }),
            querystring: Type.Object({
                limit: Type.Optional(Type.Number({ default: 20 })),
                cursor: Type.Optional(Type.String()),
            }),
        },
    }, async (request) => {

        const { NeotrixAgentRunEntity } = await import('./entities/neotrix-agent-run.entity')

        const runRepo = getPrismaClient().agentRun
        const limit = request.query.limit ?? 20

        const runs = await runRepo.find({
            where: { agentId: request.params.id },
            order: { created: 'DESC' },
            take: Math.min(limit, 100),
        })

        return {
            data: runs.map((r: any) => ({
                id: r.id,
                status: r.status,
                selectedModel: r.selectedModel,
                finalModelUsed: r.finalModelUsed,
                attemptedModels: r.attemptedModels,
                startedAt: r.startedAt,
                completedAt: r.completedAt,
                created: r.created,
                durationMs: r.startedAt && r.completedAt
                    ? new Date(r.completedAt).getTime() - new Date(r.startedAt).getTime()
                    : null,
            })),
            total: runs.length,
        }
    })

    // ─── PHASE C2: Agent Run Replay / Event History ───────────────────────
    app.get('/runs/:runId/replay', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
        },
        schema: {
            params: Type.Object({ runId: Type.String() }),
        },
    }, async (request) => {
        const runRepo = getPrismaClient().agentRun
        const run: any = await runRepo.findFirst({
            where: { id: request.params.runId }
        })

        if (!run) {
            throw new NeoTrixError({ code: ErrorCode.ENTITY_NOT_FOUND, params: { message: 'Run not found' } })
        }

        let temporalHistory: any[] | null = null;
        
        // If this run was orchestrated by Temporal, jobId will contain the workflowId
        if (run.jobId && run.jobId.startsWith('agent-run-')) {
            try {
                const { Connection, Client } = await import('@temporalio/client');
                const connection = await Connection.connect({ address: 'localhost:7233' });
                const client = new Client({ connection });
                const handle = client.workflow.getHandle(run.jobId);
                
                // Fetch the actual durable event history from Temporal
                const historyIterator = handle.fetchHistory();
                temporalHistory = [];
                for await (const event of historyIterator) {
                    temporalHistory.push(event);
                }
            } catch (err) {
                request.log.warn({ err }, `[ReplayAPI] Failed to fetch Temporal history for workflow ${run.jobId}`);
                // Fall back to database logs if Temporal server is unavailable
            }
        }

        // Return the full event history from Temporal if available, falling back to legacy logs
        return {
            runId: run.id,
            status: run.status,
            logs: temporalHistory || run.logs || [], 
            plan: run.plan || null, 
            startedAt: run.startedAt,
            completedAt: run.completedAt,
            source: temporalHistory ? 'temporal_history' : 'legacy_db_logs'
        }
    })


    // â”€â”€â”€ PHASE B5: Activity Feed â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    app.get('/activity', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
        },
        schema: {
            querystring: Type.Object({
                limit: Type.Optional(Type.Number({ default: 20 })),
            }),
        },
    }, async (request) => {
        const svc = neotrixService(request.log)
        const projectId = request.projectId!

        const limit = request.query.limit ?? 20
        const activities = await svc.listAllActivities({ projectId, limit })
        return { data: { items: activities } }
    })

    // â”€â”€â”€ PHASE F6: Failed Runs (DLQ Admin) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    app.get('/runs/failed', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
        },
        schema: {
            querystring: Type.Object({
                limit: Type.Optional(Type.Number({ default: 50 })),
            }),
        },
    }, async (request) => {

        const { NeotrixAgentRunEntity } = await import('./entities/neotrix-agent-run.entity')

        const runRepo = getPrismaClient().agentRun
        const runs = await runRepo.find({
            where: { status: 'FAILED' },
            order: { updated: 'DESC' },
            take: Math.min(request.query.limit ?? 50, 200),
        })

        return {
            data: runs.map(r => ({
                id: r.id,
                agentId: r.agentId,
                status: r.status,
                selectedModel: r.selectedModel,
                logs: r.logs,
                created: r.created,
                completedAt: r.completedAt,
            })),
            total: runs.length,
        }
    })
}

