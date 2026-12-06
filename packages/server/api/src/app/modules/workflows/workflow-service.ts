import { FastifyBaseLogger } from 'fastify'
import { getPrismaClient } from '../../lib/prisma/prisma-service'
import { flowService } from '../../flows/flow/flow.service'
import { flowRunService } from '../../flows/flow-run/flow-run-service'
import { flowVersionService } from '../../flows/flow-version/flow-version.service'
import { ExecutionType, ProgressUpdateType, RunEnvironment, type FlowRun } from '@neotrix/shared'
import type { SeekPage } from '@neotrix/shared'

interface FlowWithVersion {
  id: string
  version?: { displayName?: string }
  displayName?: string
  status: string
}

export function workflowService(log: FastifyBaseLogger) {
  const prisma = getPrismaClient()

  return {
    async triggerWorkflow(projectId: string, userId: string, workflowId: string, triggerData: unknown) {
      const flow = await flowService(log).getOnePopulatedOrThrow({ id: workflowId, projectId }) as FlowWithVersion
      const platformId = await (await import('../../project/project-service')).projectService.getPlatformId(projectId)
      const run = await flowRunService(log).start({
        projectId,
        flowId: flow.id,
        flowVersionId: flow.version!.id,
        platformId,
        payload: triggerData as Record<string, unknown>,
        synchronousHandlerId: undefined,
        httpRequestId: undefined,
        failParentOnFailure: false,
        executeTrigger: false,
        environment: RunEnvironment.PRODUCTION,
        executionType: ExecutionType.BEGIN,
        progressUpdateType: ProgressUpdateType.NONE,
      })
      return { runId: run.id, status: run.status }
    },

    async getRun(projectId: string, runId: string) {
      return flowRunService(log).getOne({ id: runId, projectId })
    },

    async listAgentWorkflows(projectId: string, agentId: string) {
      const agent = await prisma.aIAgent.findFirst({ where: { id: agentId, workspaceId: projectId } })
      if (!agent?.compiledFlowVersionId) return { data: [] }

      const flow = await flowService(log).getOne({ id: agent.compiledFlowVersionId, projectId }) as FlowWithVersion | null
      if (!flow) return { data: [] }

      const runs = await flowRunService(log).list({
        projectId,
        flowId: agent.compiledFlowVersionId,
        cursor: null,
        limit: 10,
        status: [],
      }) as unknown as SeekPage<FlowRun>

      return {
        data: [{
          id: flow.id,
          name: flow.version?.displayName ?? flow.displayName ?? 'Untitled Workflow',
          isActive: flow.status === 'ENABLED',
          recentRuns: runs.data || [],
        }],
      }
    },

    async suggestNodes(projectId: string, workflowId: string) {
      const { neotrixService } = await import('../../neotrix/neotrix.service')
      return neotrixService(log).suggestNodes({ projectId, workflowId })
    },

    async debugWorkflow(projectId: string, workflowId: string, errorMessage?: string) {
      const { neotrixService } = await import('../../neotrix/neotrix.service')
      return neotrixService(log).debugWorkflow({ projectId, workflowId, errorMessage })
    },

    async explainNode(projectId: string, workflowId: string, nodeId: string) {
      const { neotrixService } = await import('../../neotrix/neotrix.service')
      return neotrixService(log).explainNode({ projectId, workflowId, nodeId })
    },
  }
}
