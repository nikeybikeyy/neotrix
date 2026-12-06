import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from '@sinclair/typebox'
import { PrincipalType } from '@neotrix/shared'
import { securityAccess } from '@neotrix/server-shared'
import { getPrismaClient } from '../../lib/prisma/prisma-service'

export const crmController: FastifyPluginAsyncTypebox = async (app) => {
    app.get('/agents/:id/crm/contacts', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: { params: Type.Object({ id: Type.String() }) },
    }, async (request) => {
        const prisma = getPrismaClient()
        return await prisma.crmContact.findMany({
            where: { agentId: request.params.id, workspaceId: request.projectId },
            orderBy: { createdAt: 'desc' }
        });
    })

    app.post('/agents/:id/crm/contacts', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: {
            params: Type.Object({ id: Type.String() }),
            body: Type.Object({
                name: Type.String(),
                email: Type.Optional(Type.String()),
                phone: Type.Optional(Type.String()),
                company: Type.Optional(Type.String()),
                status: Type.Optional(Type.String()),
                notes: Type.Optional(Type.String())
            })
        },
    }, async (request) => {
        const prisma = getPrismaClient()
        return await prisma.crmContact.create({
            data: {
                ...request.body,
                agentId: request.params.id,
                workspaceId: request.projectId!
            }
        });
    })

    app.get('/agents/:id/crm/deals', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: { params: Type.Object({ id: Type.String() }) },
    }, async (request) => {
        const prisma = getPrismaClient()
        return await prisma.crmDeal.findMany({
            where: { agentId: request.params.id, workspaceId: request.projectId },
            orderBy: { createdAt: 'desc' }
        });
    })

    app.post('/agents/:id/crm/deals', {
        config: { security: securityAccess.project([PrincipalType.USER]) },
        schema: {
            params: Type.Object({ id: Type.String() }),
            body: Type.Object({
                title: Type.String(),
                value: Type.Number(),
                currency: Type.Optional(Type.String()),
                stage: Type.Optional(Type.String()),
                probability: Type.Optional(Type.Number()),
                notes: Type.Optional(Type.String())
            })
        },
    }, async (request) => {
        const prisma = getPrismaClient()
        return await prisma.crmDeal.create({
            data: {
                ...request.body,
                agentId: request.params.id,
                workspaceId: request.projectId!
            }
        });
    })
}
