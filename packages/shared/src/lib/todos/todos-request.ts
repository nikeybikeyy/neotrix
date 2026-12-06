import { Static, Type } from '@sinclair/typebox'
import { NtId } from '../common/id-generator'
import { StatusOption, TodoEnvironment } from '.'

const StatusOptionsSchema = Type.Array(StatusOption, { minItems: 1 })

export const ListTodosQueryParams = Type.Object({
    platformId: NtId,
    flowId: Type.Optional(NtId),
    cursor: Type.Optional(Type.String()),
    limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 100 })),
    assigneeId: Type.Optional(NtId),
    statusOptions: Type.Optional(Type.Array(Type.String())),
    title: Type.Optional(Type.String()),
    environment: Type.Optional(Type.Enum(TodoEnvironment)),
})
export type ListTodosQueryParams = Static<typeof ListTodosQueryParams>


export const ListTodoAssigneesRequestQuery = Type.Object({
})
export type ListTodoAssigneesRequestQuery = Static<typeof ListTodoAssigneesRequestQuery>

export const UpdateTodoRequestBody = Type.Object({
    title: Type.Optional(Type.String()),
    description: Type.Optional(Type.String()),
    status: Type.Optional(StatusOption),
    statusOptions: Type.Optional(StatusOptionsSchema),
    assigneeId: Type.Optional(NtId),
    isTest: Type.Optional(Type.Boolean()),
})
export type UpdateTodoRequestBody = Static<typeof UpdateTodoRequestBody>


export const CreateTodoRequestBody = Type.Object({
    title: Type.String(),
    description: Type.String(),
    statusOptions: StatusOptionsSchema,
    flowId: NtId,
    runId: Type.Optional(NtId),
    assigneeId: Type.Optional(NtId),
    resolveUrl: Type.Optional(Type.String()),
    environment: Type.Optional(Type.Enum(TodoEnvironment)),
})
export type CreateTodoRequestBody = Static<typeof CreateTodoRequestBody>

export const ResolveTodoRequestQuery = Type.Object({
    status: Type.String(),
    isTest: Type.Optional(Type.Boolean()),
})
export type ResolveTodoRequestQuery = Static<typeof ResolveTodoRequestQuery>


export const ListTodoActivitiesQueryParams = Type.Object({
    todoId: NtId,
    type: Type.Optional(Type.String()),
    cursor: Type.Optional(Type.String()),
    limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 100 })),
})

export type ListTodoActivitiesQueryParams = Static<typeof ListTodoActivitiesQueryParams>

export const CreateTodoActivityRequestBody = Type.Object({
    todoId: NtId,
    content: Type.String(),
})
export type CreateTodoActivityRequestBody = Static<typeof CreateTodoActivityRequestBody>
