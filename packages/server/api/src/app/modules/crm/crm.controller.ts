import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from '@sinclair/typebox'
import { PrincipalType } from '@neotrix/shared'
import { securityAccess } from '@neotrix/server-shared'
import { requireWorkspaceAccess, verifyAgentOwnership, verifyContactOwnership, verifyDealOwnership } from '../../lib/security/rbac'
import { crmService } from './crm-service'

export const crmController: FastifyPluginAsyncTypebox = async (app) => {
  app.get('/agents/:id/crm/contacts', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: { params: Type.Object({ id: Type.String() }) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return crmService(request.log).listContacts(request.params.id, request.projectId!)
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
        notes: Type.Optional(Type.String()),
      }),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return crmService(request.log).createContact({
      ...request.body,
      agentId: request.params.id,
      workspaceId: request.projectId!,
    })
  })

  app.get('/agents/:id/crm/deals', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: { params: Type.Object({ id: Type.String() }) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return crmService(request.log).listDeals(request.params.id, request.projectId!)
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
        notes: Type.Optional(Type.String()),
      }),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return crmService(request.log).createDeal({
      ...request.body,
      agentId: request.params.id,
      workspaceId: request.projectId!,
    })
  })

  app.get('/agents/:id/crm/activities', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: { params: Type.Object({ id: Type.String() }) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyAgentOwnership(request.params.id, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return crmService(request.log).listActivities(request.params.id, request.projectId!)
  })

  app.patch('/crm/contacts/:contactId', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: {
      params: Type.Object({ contactId: Type.String() }),
      body: Type.Partial(Type.Object({
        name: Type.String(),
        email: Type.String(),
        phone: Type.String(),
        company: Type.String(),
        status: Type.String(),
        notes: Type.String(),
      })),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    return crmService(request.log).updateContact(request.params.contactId, request.body)
  })

  app.delete('/crm/contacts/:contactId', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: { params: Type.Object({ contactId: Type.String() }) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyContactOwnership(request.params.contactId, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return crmService(request.log).deleteContact(request.params.contactId)
  })

  app.patch('/crm/deals/:dealId', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: {
      params: Type.Object({ dealId: Type.String() }),
      body: Type.Partial(Type.Object({
        title: Type.String(),
        value: Type.Number(),
        currency: Type.String(),
        stage: Type.String(),
        probability: Type.Number(),
        notes: Type.String(),
      })),
    },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    return crmService(request.log).updateDeal(request.params.dealId, request.body)
  })

  app.delete('/crm/deals/:dealId', {
    config: { security: securityAccess.project([PrincipalType.USER]) },
    schema: { params: Type.Object({ dealId: Type.String() }) },
  }, async (request) => {
    if (!await requireWorkspaceAccess(request, request.server)) return
    if (!await verifyDealOwnership(request.params.dealId, request.projectId!)) {
      return request.server.status(403).send({ error: 'Forbidden' })
    }
    return crmService(request.log).deleteDeal(request.params.dealId)
  })
}
