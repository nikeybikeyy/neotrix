export * from './models/model-registry'
export * from './models/model-router'
import { Static, Type } from '@sinclair/typebox'

export const NeotrixAgent = Type.Object({
    id: Type.String(),
    name: Type.String(),
    description: Type.Optional(Type.String()),
    role: Type.Optional(Type.String()),
    status: Type.String({ default: 'ACTIVE' }),
    systemPrompt: Type.Optional(Type.String()),
    skills: Type.Array(Type.String(), { default: [] }),
    triggers: Type.Array(
      Type.Object({
        type: Type.Union([Type.Literal('manual'), Type.Literal('scheduled'), Type.Literal('event')]),
        config: Type.Record(Type.String(), Type.Any())
      }),
      { default: [] }
    ),
    compiledFlowVersionId: Type.Optional(Type.String()),
    compiledFlowHash: Type.Optional(Type.String()),
    model: Type.String({ default: 'google/gemini-flash-1.5' }),
    modelCategory: Type.String({ default: 'llm' }),
    temperature: Type.Number({ default: 0.7 }),
    avatarUrl: Type.Optional(Type.String()),
    lastActiveAt: Type.Optional(Type.String()),
    internalFlowId: Type.String(),
    projectId: Type.String(),
    created: Type.String(),
    updated: Type.String(),
})
export type NeotrixAgent = Static<typeof NeotrixAgent>

export const NeotrixChatSession = Type.Object({
    id: Type.String(),
    projectId: Type.String(),
    userId: Type.String(),
    title: Type.Optional(Type.String()),
    created: Type.String(),
    updated: Type.String(),
})
export type NeotrixChatSession = Static<typeof NeotrixChatSession>

export const NeotrixChatMessage = Type.Object({
    id: Type.String(),
    sessionId: Type.String(),
    role: Type.Union([Type.Literal('user'), Type.Literal('assistant')]),
    content: Type.String(),
    created: Type.String(),
})
export type NeotrixChatMessage = Static<typeof NeotrixChatMessage>
