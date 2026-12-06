import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from '@sinclair/typebox'
import { PrincipalType } from '@neotrix/shared'
import { securityAccess } from '@neotrix/server-shared'
import { neotrixService } from '../neotrix.service'
import { openRouterService } from '../openrouter.service'
import { agentPubSub } from '../agent-pubsub'
import { agentMemoryService } from '../agent-memory.service'
import { FastifyRequest } from 'fastify'

export const conversationController: FastifyPluginAsyncTypebox = async (app) => {
    app.post('/chat/message', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
            rateLimit: {
                max: 20,
                timeWindow: '1 minute',
                keyGenerator: (req: FastifyRequest) => req.principal?.id ?? req.ip,
            },
        },
        schema: {
            body: Type.Object({
                sessionId: Type.Optional(Type.String()),
                flowId: Type.Optional(Type.String()),
                agentId: Type.Optional(Type.String()),
                content: Type.String(),
            }),
        },
    }, async (request, reply) => {
        const memoryService = agentMemoryService(request.log);

        let memoryContext = '';
        if (request.body.agentId) {
            memoryContext = await memoryService.buildContextBlock(
                request.body.agentId,
                request.projectId!,
                request.body.content
            );
        }

        const result = await neotrixService(request.log).chat({
            projectId: request.projectId!,
            userId: request.principal!.id,
            sessionId: request.body.sessionId,
            flowId: request.body.flowId,
            agentId: request.body.agentId,
            message: request.body.content,
            memoryContext,
        })

        if (request.body.agentId) {
            memoryService.ingest({
                agentId: request.body.agentId,
                workspaceId: request.projectId!,
                userId: request.principal!.id,
                content: request.body.content,
                type: 'EPISODIC',
                source: 'CONVERSATION',
                tags: ['chat', 'user-message'],
            }).catch((err) => request.log.warn({ err }, '[Memory] Background ingest failed'));
        }

        if ('error' in result) {
            return reply.code(500).send({ error: result.error })
        }

        reply.raw.setHeader('Content-Type', 'text/event-stream');
        reply.raw.setHeader('Cache-Control', 'no-cache');
        reply.raw.setHeader('Connection', 'keep-alive');

        reply.raw.write(`data: ${JSON.stringify({ type: 'session_info', sessionId: result.sessionId, userMessageId: result.userMessage.id })}\n\n`);

        if (result.runId) {
            const cleanup = agentPubSub(request.log).subscribeToRun(result.runId, (event) => {
                reply.raw.write(`data: ${JSON.stringify(event)}\n\n`);
                if (event.type === 'final_output' || event.type === 'execution_error') {
                    reply.raw.write(`data: [DONE]\n\n`);
                    cleanup();
                    reply.raw.end();
                }
            });

            request.raw.on('close', () => {
                cleanup();
            });
            
            return;
        }

        if (result.stream) {
            for await (const chunk of result.stream) {
                const content = chunk.choices[0]?.delta?.content || '';
                if (content) {
                    reply.raw.write(`data: ${JSON.stringify({ type: 'token', content })}\n\n`);
                }
            }
            reply.raw.write(`data: [DONE]\n\n`);
            reply.raw.end();
        }
    })

    app.post('/copilot/message', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
            rateLimit: {
                max: 20,
                timeWindow: '1 minute',
                keyGenerator: (req: FastifyRequest) => req.principal?.id ?? req.ip,
            },
        },
        schema: {
            body: Type.Object({
                model: Type.String(),
                customKey: Type.Optional(Type.String()),
                messages: Type.Array(Type.Object({
                    role: Type.Union([Type.Literal('user'), Type.Literal('assistant'), Type.Literal('system')]),
                    content: Type.String()
                })),
                workflowId: Type.Optional(Type.String()),
                currentWorkflow: Type.Optional(Type.Any()),
            }),
        },
    }, async (request, reply) => {
        const { model, messages, customKey, currentWorkflow } = request.body;

        const systemPrompt = `
You are the Neotrix AI Copilot embedded in a workflow builder.
You have full context of the current workflow.

Current workflow context:
${currentWorkflow ? JSON.stringify(currentWorkflow, null, 2) : 'No workflow context available.'}

Provide helpful, technical answers. If the user asks you to modify the workflow, output JSON blocks for tool calls.
Never mention OpenAI or Anthropic. You are the Neotrix AI Copilot.
`;

        const fullMessages = [
            { role: 'system' as const, content: systemPrompt },
            ...messages
        ];

        try {
            await openRouterService.chatStream({
                model,
                messages: fullMessages,
            }, reply, customKey);
        } catch (error: unknown) {
            request.log.error({ err: error }, '[NCE] Copilot Stream Error');
            if (!reply.raw.headersSent) {
                reply.raw.setHeader('Content-Type', 'text/event-stream');
                reply.raw.setHeader('Cache-Control', 'no-cache');
                reply.raw.setHeader('Connection', 'keep-alive');
            }
            reply.raw.write(`data: ${JSON.stringify(`\n\n[Error communicating with model: ${error instanceof Error ? error.message : String(error)}]`)}\n\n`);
            reply.raw.write(`data: [DONE]\n\n`);
            reply.raw.end();
        }
    })
}
