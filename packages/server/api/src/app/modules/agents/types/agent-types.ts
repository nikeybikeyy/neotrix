import { Type, Static } from '@sinclair/typebox'

export const CreateAgentSchema = Type.Object({
  name: Type.String({ minLength: 1, maxLength: 100 }),
  description: Type.Optional(Type.String()),
  flowId: Type.Optional(Type.String()),
  role: Type.Optional(Type.String()),
  status: Type.Optional(Type.String()),
  systemPrompt: Type.Optional(Type.String()),
  skills: Type.Optional(Type.Array(Type.String())),
  model: Type.Optional(Type.String()),
  temperature: Type.Optional(Type.Number()),
  avatarUrl: Type.Optional(Type.String()),
})
export type CreateAgentInput = Static<typeof CreateAgentSchema>

export const UpdateAgentSchema = Type.Partial(
  Type.Object({
    name: Type.String({ minLength: 1, maxLength: 100 }),
    description: Type.Optional(Type.String()),
    role: Type.Optional(Type.String()),
    status: Type.String(),
    systemPrompt: Type.Optional(Type.String()),
    skills: Type.Array(Type.String()),
    model: Type.String(),
    temperature: Type.Number(),
    triggers: Type.Optional(
      Type.Array(
        Type.Object({
          type: Type.Union([Type.Literal('manual'), Type.Literal('scheduled'), Type.Literal('event')]),
          config: Type.Record(Type.String(), Type.Any()),
        })
      )
    ),
    avatarUrl: Type.Optional(Type.String()),
  })
)
export type UpdateAgentInput = Static<typeof UpdateAgentSchema>

export const AgentResponseSchema = Type.Object({
  id: Type.String(),
  name: Type.String(),
  description: Type.Optional(Type.String()),
  role: Type.Optional(Type.String()),
  status: Type.String(),
  model: Type.String(),
  temperature: Type.Number(),
  systemPrompt: Type.Optional(Type.String()),
  skills: Type.Array(Type.String()),
  avatarUrl: Type.Optional(Type.String()),
  lastActiveAt: Type.Optional(Type.String()),
  compiledFlowVersionId: Type.Optional(Type.String()),
  compiledFlowHash: Type.Optional(Type.String()),
  createdAt: Type.String(),
  updatedAt: Type.String(),
})
