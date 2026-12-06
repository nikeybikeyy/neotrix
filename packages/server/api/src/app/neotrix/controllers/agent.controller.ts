import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from '@sinclair/typebox'
import { PrincipalType, WebsocketClientEvent } from '@neotrix/shared'
import { securityAccess } from '@neotrix/server-shared'
import { neotrixService } from '../neotrix.service'
import { FastifyRequest } from 'fastify'

export const agentController: FastifyPluginAsyncTypebox = async (app) => {
    app.get('/agents', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
    }, async (request) => {
        const agents = await neotrixService(request.log).listAgents({ projectId: request.projectId! })
        return { data: { agents, total: agents.length } }
    })

    app.post('/agents', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
            rateLimit: { max: 20, timeWindow: '1 minute' },
        },
        schema: {
            body: Type.Object({
                name: Type.String(),
                description: Type.Optional(Type.String()),
                flowId: Type.Optional(Type.String()),
                role: Type.Optional(Type.String()),
                status: Type.Optional(Type.String()),
                systemPrompt: Type.Optional(Type.String()),
                skills: Type.Optional(Type.Array(Type.String())),
                model: Type.Optional(Type.String()),
                temperature: Type.Optional(Type.Number()),
                avatarUrl: Type.Optional(Type.String()),
            }),
        },
    }, async (request) => {
        return await neotrixService(request.log).createAgent({
            projectId: request.projectId!,
            name: request.body.name,
            description: request.body.description,
            flowId: request.body.flowId,
            role: request.body.role,
            status: request.body.status,
            systemPrompt: request.body.systemPrompt,
            skills: request.body.skills,
            model: request.body.model,
            temperature: request.body.temperature,
            avatarUrl: request.body.avatarUrl,
        })
    })

    app.get('/agents/:id', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: { params: Type.Object({ id: Type.String() }) },
    }, async (request) => {
        return await neotrixService(request.log).getAgent({
            projectId: request.projectId!,
            agentId: request.params.id,
        })
    })

    app.patch('/agents/:id', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
            rateLimit: { max: 30, timeWindow: '1 minute' },
        },
        schema: {
            params: Type.Object({ id: Type.String() }),
            body: Type.Partial(Type.Object({
                name: Type.String(),
                description: Type.Optional(Type.String()),
                role: Type.Optional(Type.String()),
                status: Type.String(),
                systemPrompt: Type.Optional(Type.String()),
                skills: Type.Array(Type.String()),
                model: Type.String(),
                temperature: Type.Number(),
                triggers: Type.Optional(Type.Array(
                    Type.Object({
                        type: Type.Union([Type.Literal('manual'), Type.Literal('scheduled'), Type.Literal('event')]),
                        config: Type.Record(Type.String(), Type.Any())
                    })
                )),
                avatarUrl: Type.Optional(Type.String()),
            })),
        },
    }, async (request) => {
        const currentUpdatedAt = request.headers['if-unmodified-since'] as string | undefined;
        return await neotrixService(request.log).updateAgent({
            projectId: request.projectId!,
            agentId: request.params.id,
            update: request.body,
            currentUpdatedAt,
        })
    })

    app.post('/agents/:id/compile', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
            rateLimit: { max: 20, timeWindow: '1 minute' },
        },
        schema: { params: Type.Object({ id: Type.String() }) },
    }, async (request) => {
        const agent = await neotrixService(request.log).getAgent({
            projectId: request.projectId!,
            agentId: request.params.id,
        })
        const { compileAgentDag } = await import('../agent-dag-compiler')
        const { websocketService } = await import('../../core/websockets.service')
        
        const forceAgent = { ...agent, compiledFlowHash: null };
        const result = await compileAgentDag({ agent: forceAgent, projectId: request.projectId!, log: request.log });
        
        await neotrixService(request.log).updateAgent({
            projectId: request.projectId!,
            agentId: request.params.id,
            update: {
                compiledFlowVersionId: result.compiledFlowVersionId!,
                compiledFlowHash: result.compiledFlowHash!
            }
        });
        
        websocketService.to(request.projectId!).emit(WebsocketClientEvent.AGENT_DAG_COMPILED, {
            agentId: agent.id,
            compiledFlowVersionId: result.compiledFlowVersionId,
            compiledFlowHash: result.compiledFlowHash
        });

        return { compiledFlowVersionId: result.compiledFlowVersionId, compiledFlowHash: result.compiledFlowHash };
    })

    app.post('/agents/:id/run', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
            rateLimit: { max: 10, timeWindow: '1 minute' },
        },
        schema: {
            params: Type.Object({ id: Type.String() }),
            body: Type.Unknown(),
        },
    }, async (request) => {
        return await neotrixService(request.log).triggerAgent({
            projectId: request.projectId!,
            agentId: request.params.id,
            input: request.body,
        })
    })

    app.get('/agents/:id/activity', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: { params: Type.Object({ id: Type.String() }) },
    }, async (request) => {
        return await neotrixService(request.log).listActivities({
            projectId: request.projectId!,
            agentId: request.params.id,
        })
    })
}
