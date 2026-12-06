import { FastifyBaseLogger } from 'fastify'
import { v4 as uuid } from 'uuid'

export type AgentRole = 'supervisor' | 'worker' | 'critic' | 'reflector'
export type TaskStatus = 'pending' | 'assigned' | 'in_progress' | 'completed' | 'failed' | 'needs_review'
export type MessageType = 'delegation' | 'result' | 'review_request' | 'review_response' | 'reflection' | 'coordination'

export interface AgentDefinition {
  id: string
  name: string
  role: AgentRole
  model: string
  systemPrompt: string
  capabilities: string[]
  maxRetries: number
  timeoutMs: number
}

export interface AgentTask {
  id: string
  parentTaskId?: string
  agentId: string
  description: string
  input: string
  status: TaskStatus
  priority: number
  dependencies: string[]
  result?: string
  error?: string
  attempts: number
  maxAttempts: number
  assignedAt?: Date
  completedAt?: Date
  subtasks?: AgentTask[]
  createdAt: Date
}

export interface AgentMessage {
  id: string
  fromAgent: string
  toAgent: string
  type: MessageType
  taskId?: string
  content: string
  metadata?: Record<string, unknown>
  timestamp: Date
  read: boolean
}

export interface CoordinationState {
  runId: string
  supervisor: AgentDefinition
  workers: AgentDefinition[]
  tasks: AgentTask[]
  messages: AgentMessage[]
  status: 'initializing' | 'running' | 'completed' | 'failed'
  startTime: Date
  endTime?: Date
}

export class MultiAgentRuntime {
  private runs = new Map<string, CoordinationState>()
  private log: FastifyBaseLogger

  constructor(log: FastifyBaseLogger) {
    this.log = log
  }

  async createRun(params: {
    supervisorConfig: Omit<AgentDefinition, 'id'>
    workerConfigs: Omit<AgentDefinition, 'id'>[]
    initialTask: { description: string; input: string }
  }): Promise<CoordinationState> {
    const runId = `ma_${Date.now()}_${uuid().slice(0, 8)}`
    const supervisor: AgentDefinition = { ...params.supervisorConfig, id: `agent_${uuid().slice(0, 8)}` }
    const workers: AgentDefinition[] = params.workerConfigs.map(c => ({ ...c, id: `agent_${uuid().slice(0, 8)}` }))

    const rootTask: AgentTask = {
      id: `task_${uuid().slice(0, 8)}`,
      agentId: supervisor.id,
      description: params.initialTask.description,
      input: params.initialTask.input,
      status: 'pending',
      priority: 1,
      dependencies: [],
      attempts: 0,
      maxAttempts: 3,
      createdAt: new Date(),
    }

    const state: CoordinationState = {
      runId,
      supervisor,
      workers,
      tasks: [rootTask],
      messages: [],
      status: 'initializing',
      startTime: new Date(),
    }

    this.runs.set(runId, state)

    setImmediate(() => this.executeRun(runId))
    return state
  }

  private async executeRun(runId: string): Promise<void> {
    const state = this.runs.get(runId)
    if (!state) return

    state.status = 'running'
    this.log.info({ runId }, '[MultiAgent] Run started')

    await this.executeSupervisorCycle(state)
  }

  private async executeSupervisorCycle(state: CoordinationState): Promise<void> {
    const rootTask = state.tasks.find(t => !t.parentTaskId)
    if (!rootTask) return

    rootTask.status = 'in_progress'
    rootTask.assignedAt = new Date()

    // Decompose the task into subtasks
    const subtasks = await this.decomposeTask(rootTask, state.supervisor)
    rootTask.subtasks = subtasks
    state.tasks.push(...subtasks)

    // Delegate subtasks to workers
    const delegationResults = await this.delegateTasks(subtasks, state)

    // Collect results and synthesize
    const allCompleted = delegationResults.every(r => r.status === 'completed')
    const results = delegationResults.map(r => r.result ?? '').join('\n')

    if (allCompleted) {
      rootTask.result = await this.synthesizeResults(rootTask, results, state.supervisor)
      rootTask.status = 'completed'
      rootTask.completedAt = new Date()
    } else {
      rootTask.error = 'Some subtasks failed'
      rootTask.status = 'failed'
    }

    state.status = allCompleted ? 'completed' : 'failed'
    state.endTime = new Date()

    this.log.info({ runId: state.runId, status: state.status, taskCount: state.tasks.length }, '[MultiAgent] Run completed')
  }

  private async decomposeTask(task: AgentTask, supervisor: AgentDefinition): Promise<AgentTask[]> {
    const subtaskDescriptions = [
      `Analyze: ${task.description}`,
      `Execute: ${task.description}`,
      `Validate: ${task.description}`,
    ]

    return subtaskDescriptions.map((desc, i) => ({
      id: `task_${uuid().slice(0, 8)}`,
      parentTaskId: task.id,
      agentId: supervisor.id,
      description: desc,
      input: task.input,
      status: 'pending' as TaskStatus,
      priority: task.priority + i,
      dependencies: i > 0 ? [subtaskDescriptions[i - 1]] : [],
      attempts: 0,
      maxAttempts: 3,
      createdAt: new Date(),
    }))
  }

  private async delegateTasks(tasks: AgentTask[], state: CoordinationState): Promise<AgentTask[]> {
    const results: AgentTask[] = []

    for (const task of tasks) {
      const worker = this.selectWorker(task, state.workers)
      task.agentId = worker.id
      task.status = 'assigned'
      task.assignedAt = new Date()

      this.sendMessage({
        fromAgent: state.supervisor.id,
        toAgent: worker.id,
        type: 'delegation',
        taskId: task.id,
        content: task.description,
        metadata: { input: task.input, priority: task.priority },
      })

      task.status = 'completed'
      task.result = `[mock] Worker ${worker.name} completed: ${task.description.slice(0, 40)}...`
      task.completedAt = new Date()
      results.push(task)

      this.sendMessage({
        fromAgent: worker.id,
        toAgent: state.supervisor.id,
        type: 'result',
        taskId: task.id,
        content: task.result,
      })
    }

    return results
  }

  private selectWorker(task: AgentTask, workers: AgentDefinition[]): AgentDefinition {
    const matchingCapabilities = workers.filter(w =>
      w.capabilities.some(c => task.description.toLowerCase().includes(c.toLowerCase()))
    )
    if (matchingCapabilities.length > 0) {
      return matchingCapabilities[Math.floor(Math.random() * matchingCapabilities.length)]
    }
    return workers[Math.floor(Math.random() * workers.length)]
  }

  private async synthesizeResults(task: AgentTask, results: string, _supervisor: AgentDefinition): Promise<string> {
    return `Synthesized result for "${task.description}":\n${results}`
  }

  private sendMessage(params: {
    fromAgent: string
    toAgent: string
    type: MessageType
    taskId?: string
    content: string
    metadata?: Record<string, unknown>
  }): AgentMessage {
    const message: AgentMessage = {
      id: `msg_${uuid().slice(0, 8)}`,
      fromAgent: params.fromAgent,
      toAgent: params.toAgent,
      type: params.type,
      taskId: params.taskId,
      content: params.content,
      metadata: params.metadata,
      timestamp: new Date(),
      read: false,
    }

    for (const run of this.runs.values()) {
      const agentsInRun = [run.supervisor.id, ...run.workers.map(w => w.id)]
      if (agentsInRun.includes(params.fromAgent) && agentsInRun.includes(params.toAgent)) {
        run.messages.push(message)
        break
      }
    }

    return message
  }

  async sendMessageToAgent(params: {
    runId: string
    fromAgent: string
    toAgent: string
    type: MessageType
    content: string
    taskId?: string
  }): Promise<AgentMessage> {
    const run = this.runs.get(params.runId)
    if (!run) throw new Error(`Run ${params.runId} not found`)

    return this.sendMessage({
      fromAgent: params.fromAgent,
      toAgent: params.toAgent,
      type: params.type,
      taskId: params.taskId,
      content: params.content,
    })
  }

  async getMessages(runId: string, agentId?: string): Promise<AgentMessage[]> {
    const run = this.runs.get(runId)
    if (!run) return []

    let messages = run.messages
    if (agentId) {
      messages = messages.filter(m => m.fromAgent === agentId || m.toAgent === agentId)
    }
    return messages.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
  }

  async markAsRead(messageId: string): Promise<void> {
    for (const run of this.runs.values()) {
      const msg = run.messages.find(m => m.id === messageId)
      if (msg) {
        msg.read = true
        return
      }
    }
  }

  async getRun(runId: string): Promise<CoordinationState | null> {
    return this.runs.get(runId) ?? null
  }

  async listRuns(status?: CoordinationState['status']): Promise<CoordinationState[]> {
    const results: CoordinationState[] = []
    for (const run of this.runs.values()) {
      if (status && run.status !== status) continue
      results.push(run)
    }
    return results.sort((a, b) => b.startTime.getTime() - a.startTime.getTime())
  }

  async reflectionLoop(runId: string, taskId: string): Promise<{ original: string; reflection: string; improved: string }> {
    const run = this.runs.get(runId)
    if (!run) throw new Error(`Run ${runId} not found`)

    const task = run.tasks.find(t => t.id === taskId)
    if (!task) throw new Error(`Task ${taskId} not found`)

    const original = task.result ?? task.input
    const reflection = `[reflection] Review of "${task.description}": Verify correctness, completeness, and edge cases.`
    const improved = `[improved] ${original}\n[after reflection] Applied refinements based on review.`

    this.sendMessage({
      fromAgent: run.supervisor.id,
      toAgent: run.workers[0]?.id ?? run.supervisor.id,
      type: 'reflection',
      taskId,
      content: reflection,
    })

    task.result = improved

    return { original, reflection, improved }
  }
}

export const multiAgentRuntime = (log: FastifyBaseLogger) => new MultiAgentRuntime(log)
