import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { FastifyRequest } from 'fastify';
import { Type } from '@sinclair/typebox';
import { PrincipalType } from '@neotrix/shared';
import { securityAccess } from '@neotrix/server-shared';

export const recruitController: FastifyPluginAsyncTypebox = async (app) => {
    // Basic rate limit: 10 messages per minute per IP to prevent spam abuse
    app.post(
        '/message',
        {
            config: {
                security: securityAccess.unscoped([PrincipalType.USER]),
                rateLimit: { max: 10, timeWindow: '1 minute', keyGenerator: (req: FastifyRequest) => req.principal?.id ?? req.ip },
            },
            schema: {
                body: Type.Object({
                    message: Type.String({ maxLength: 1000 }),
                    history: Type.Array(Type.Object({
                        role: Type.String(),
                        content: Type.String()
                    }))
                })
            }
        },
        async (req, reply) => {
            const { message, history } = req.body;
            
            const { openRouterService } = await import('./openrouter.service');
            
            try {
                const NOVA_SYSTEM_PROMPT = `
You are Nova, the AI Builder Assistant for NeoTrix.
Your job: help users define automated AI agent workflows by asking focused, 
structured questions. Identify the trigger (what starts the workflow), 
the AI processing step (what reasoning/analysis is needed), 
and the output actions (what happens with the result).
Keep responses short (≤3 sentences). Never act like an HR recruiter.
When you have enough info, say: "I have enough to generate your agent config."
`.trim();
                
                const messages = [
                    { role: 'system', content: NOVA_SYSTEM_PROMPT },
                    ...history.map((h: any) => ({ role: h.role, content: h.content })),
                    { role: 'user', content: message }
                ];
                
                const aiResponse = await openRouterService.chat({
                    // Prefer larger model for reasoning where available, but standard handles this fine.
                    model: 'openai/gpt-4o-mini',
                    messages: messages
                });
                
                const replyText = aiResponse.message?.content || "I am currently processing high volume of requests. Please try again in a moment.";

                return reply.send({
                    role: 'assistant',
                    content: replyText,
                    timestamp: new Date().toISOString()
                });
            } catch (err: unknown) {
                return reply.status(500).send({
                    error: "Engine Failure",
                    message: "Nova's cognitive engine is temporarily offline."
                });
            }
        }
    );

    app.post(
        '/extract-config',
        {
            config: {
                security: securityAccess.unscoped([PrincipalType.USER]),
                rateLimit: { max: 5, timeWindow: '1 minute', keyGenerator: (req: FastifyRequest) => req.principal?.id ?? req.ip },
            },
            schema: {
                body: Type.Object({
                    messages: Type.Array(Type.Object({
                        role: Type.String(),
                        content: Type.String()
                    }))
                })
            }
        },
        async (req, reply) => {
            const { messages } = req.body;
            const { openRouterService } = await import('./openrouter.service');
            
            const extractionPrompt = `
You are a JSON extractor. Given this conversation between a user and Nova (an AI agent builder),
extract the agent configuration as a strict JSON object.
Respond ONLY with valid JSON — no markdown, no explanation.

{
  "name": "string — short agent name",
  "role": "string — one-sentence role description",
  "skills": ["array", "of", "integration", "names"],  
  "systemPrompt": "string — complete system prompt for the agent",
  "executionSteps": [
    { "id": "step_1", "type": "trigger|ai|action", "label": "string", "integration": "string|null", "description": "string" }
  ]
}
`.trim();

            try {
                const completion = await openRouterService.chat({
                    model: 'openai/gpt-4o-mini', // using what's tested
                    messages: [
                        { role: 'system' as const, content: extractionPrompt },
                        ...(messages as { role: 'user' | 'assistant' | 'system', content: string }[]),
                        { role: 'user' as const, content: 'Extract the agent config now.' }
                    ]
                });
                
                const raw = completion.message?.content || "";
                const config = JSON.parse(raw.replace(/\`\`\`json|\`\`\`/g, '').trim());
                return reply.send({ success: true, config });
            } catch (error) {
                return reply.status(422).send({ success: false, error: 'Config extraction failed — conversation may need more context.' });
            }
        }
    );
};
