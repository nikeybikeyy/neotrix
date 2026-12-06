import { FastifyPluginAsync } from 'fastify'
import { agentController } from './agents/agent.controller'
import { taskController } from './tasks/task.controller'
import { workflowController } from './workflows/workflow.controller'
import { crmController } from './crm/crm.controller'
import { dashboardController } from './dashboard/dashboard.controller'
import { memoryController } from './memory/memory.controller'
import { authController } from './auth/auth.controller'
import { analyticsController } from './analytics/analytics.controller'

export const neotrixV2Module: FastifyPluginAsync = async (app) => {
  app.log.info('[NeoTrix-v2] Registering domain-scoped modules')

  await app.register(agentController, { prefix: '/v1/neotrix' })
  await app.register(taskController, { prefix: '/v1/neotrix' })
  await app.register(workflowController, { prefix: '/v1/neotrix' })
  await app.register(crmController, { prefix: '/v1/neotrix' })
  await app.register(dashboardController, { prefix: '/v1/neotrix' })
  await app.register(memoryController, { prefix: '/v1/neotrix' })
  await app.register(authController, { prefix: '/v1/neotrix' })
  await app.register(analyticsController, { prefix: '/v1/neotrix' })
}
