import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from '@sinclair/typebox'
import { PrincipalType } from '@neotrix/shared'
import { securityAccess } from '@neotrix/server-shared'
import { neotrixService } from '../neotrix.service'
import { FastifyRequest } from 'fastify'

export const taskController: FastifyPluginAsyncTypebox = async (app) => {
    app.post('/tasks', {
        config: {
            security: securityAccess.project([PrincipalType.USER]),
            rateLimit: { max: 20, timeWindow: '1 minute' },
        },
        schema: {
            body: Type.Object({
                agentId: Type.String(),
                title: Type.String(),
                description: Type.Optional(Type.String()),
                priority: Type.String(),
                dueDate: Type.Optional(Type.String()),
                inputData: Type.Optional(Type.Any()),
            }),
        },
    }, async (request) => {
        return await neotrixService(request.log).createTask({
            projectId: request.projectId!,
            agentId: request.body.agentId as string,
            title: request.body.title as string,
            description: request.body.description as string,
            priority: request.body.priority as 'LOW' | 'MEDIUM' | 'HIGH',
            dueDate: request.body.dueDate as string,
            inputData: request.body.inputData,
        })
    })

    app.get('/tasks', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: { querystring: Type.Optional(Type.Object({ agentId: Type.Optional(Type.String()) })) },
    }, async (request) => {
        return await neotrixService(request.log).listTasks({
            projectId: request.projectId!,
            agentId: request.query.agentId,
        })
    })

    app.patch('/tasks/:taskId', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: {
            params: Type.Object({ taskId: Type.String() }),
            body: Type.Partial(Type.Object({
                status: Type.String(),
                title: Type.String(),
                description: Type.Optional(Type.String()),
                priority: Type.String(),
                inputData: Type.Optional(Type.Any()),
                outputData: Type.Optional(Type.Any()),
                linkedRunId: Type.Optional(Type.String()),
            })),
        },
    }, async (request) => {
        return await neotrixService(request.log).updateTask({
            projectId: request.projectId!,
            taskId: request.params.taskId,
            status: request.body.status as 'IN_PROGRESS' | 'COMPLETED' | 'CANCELED' | 'TODO' | undefined,
            title: request.body.title as string,
            description: request.body.description as string,
            priority: request.body.priority as 'LOW' | 'MEDIUM' | 'HIGH' | undefined,
            inputData: request.body.inputData,
            outputData: request.body.outputData,
            linkedRunId: request.body.linkedRunId,
        })
    })

    app.delete('/tasks/:taskId', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: { params: Type.Object({ taskId: Type.String() }) },
    }, async (request) => {
        return await neotrixService(request.log).deleteTask({
            projectId: request.projectId!,
            taskId: request.params.taskId,
        })
    })
}
