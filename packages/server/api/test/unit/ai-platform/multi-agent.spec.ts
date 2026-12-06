let uuidCounter = 0
jest.mock('uuid', () => ({ v4: jest.fn(() => `${String(++uuidCounter).padStart(8, '0')}-0000-4000-8000-000000000000`) }))

import { multiAgentRuntime } from '../../../src/app/ai-platform/multi-agent/multi-agent.service'

const workerCfg = { name: 'Wrk', role: 'worker' as const, model: 'gpt-3.5', systemPrompt: '', capabilities: [], maxRetries: 1, timeoutMs: 10000 }
const superCfg = { name: 'Super', role: 'supervisor' as const, model: 'gpt-4', systemPrompt: '', capabilities: [], maxRetries: 1, timeoutMs: 10000 }

describe('MultiAgentRuntime', () => {
    let mockLog: any
    let runtime: ReturnType<typeof multiAgentRuntime>

    beforeEach(() => {
        uuidCounter = 0
        mockLog = { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() }
        runtime = multiAgentRuntime(mockLog)
    })

    describe('createRun', () => {
        it('should create a run with supervisor and workers', async () => {
            const result = await runtime.createRun({
                supervisorConfig: { ...superCfg, systemPrompt: 'Oversee', capabilities: ['plan'], maxRetries: 3, timeoutMs: 30000 },
                workerConfigs: [{ ...workerCfg, name: 'Worker1', capabilities: ['code'], maxRetries: 2, timeoutMs: 15000 }],
                initialTask: { description: 'Build feature', input: 'Create a login page' },
            })

            expect(result.runId).toMatch(/^ma_/)
            expect(result.status).toBe('initializing')
            expect(result.supervisor.role).toBe('supervisor')
            expect(result.workers).toHaveLength(1)
            expect(result.tasks).toHaveLength(1)
            expect(result.tasks[0].description).toBe('Build feature')
        })

        it('should generate unique IDs for each run', async () => {
            const r1 = await runtime.createRun({
                supervisorConfig: superCfg, workerConfigs: [workerCfg],
                initialTask: { description: 'Task 1', input: 'input1' },
            })
            const r2 = await runtime.createRun({
                supervisorConfig: superCfg, workerConfigs: [workerCfg],
                initialTask: { description: 'Task 2', input: 'input2' },
            })
            expect(r1.runId).not.toBe(r2.runId)
        })
    })

    describe('listRuns', () => {
        it('should list all runs', async () => {
            const r1 = await runtime.createRun({ supervisorConfig: superCfg, workerConfigs: [workerCfg], initialTask: { description: 'T1', input: 'i1' } })
            const r2 = await runtime.createRun({ supervisorConfig: superCfg, workerConfigs: [workerCfg], initialTask: { description: 'T2', input: 'i2' } })

            const runs = await runtime.listRuns()
            expect(runs).toHaveLength(2)
        })

        it('should filter runs by status', async () => {
            await runtime.createRun({ supervisorConfig: superCfg, workerConfigs: [workerCfg], initialTask: { description: 'T', input: 'i' } })

            const initializing = await runtime.listRuns('initializing')
            expect(initializing).toHaveLength(1)

            const running = await runtime.listRuns('running')
            expect(running).toHaveLength(0)
        })
    })

    describe('getRun', () => {
        it('should return a specific run', async () => {
            const created = await runtime.createRun({ supervisorConfig: superCfg, workerConfigs: [workerCfg], initialTask: { description: 'T', input: 'i' } })

            const found = await runtime.getRun(created.runId)
            expect(found).not.toBeNull()
            expect(found!.runId).toBe(created.runId)
        })

        it('should return null for non-existent run', async () => {
            const found = await runtime.getRun('non-existent')
            expect(found).toBeNull()
        })
    })

    describe('sendMessageToAgent', () => {
        it('should send a message between agents', async () => {
            const run = await runtime.createRun({ supervisorConfig: superCfg, workerConfigs: [workerCfg], initialTask: { description: 'T', input: 'i' } })

            const msg = await runtime.sendMessageToAgent({
                runId: run.runId,
                fromAgent: run.supervisor.id,
                toAgent: run.workers[0].id,
                type: 'delegation',
                content: 'Do this task',
            })

            expect(msg.id).toMatch(/^msg_/)
            expect(msg.type).toBe('delegation')
            expect(msg.read).toBe(false)
        })

        it('should throw for non-existent run', async () => {
            await expect(runtime.sendMessageToAgent({
                runId: 'bad-id', fromAgent: 'a', toAgent: 'b', type: 'delegation', content: 'hi',
            })).rejects.toThrow('Run bad-id not found')
        })
    })

    describe('getMessages', () => {
        it('should get all messages for a run', async () => {
            const run = await runtime.createRun({ supervisorConfig: superCfg, workerConfigs: [workerCfg], initialTask: { description: 'T', input: 'i' } })

            await runtime.sendMessageToAgent({ runId: run.runId, fromAgent: run.supervisor.id, toAgent: run.workers[0].id, type: 'delegation', content: 'Task 1' })
            await runtime.sendMessageToAgent({ runId: run.runId, fromAgent: run.workers[0].id, toAgent: run.supervisor.id, type: 'result', content: 'Done' })

            const messages = await runtime.getMessages(run.runId)
            expect(messages).toHaveLength(2)
        })

        it('should filter messages by agent', async () => {
            const run = await runtime.createRun({ supervisorConfig: superCfg, workerConfigs: [workerCfg], initialTask: { description: 'T', input: 'i' } })
            await runtime.sendMessageToAgent({ runId: run.runId, fromAgent: run.supervisor.id, toAgent: run.workers[0].id, type: 'delegation', content: 'Do it' })

            const filtered = await runtime.getMessages(run.runId, run.supervisor.id)
            expect(filtered).toHaveLength(1)
            expect(filtered[0].fromAgent).toBe(run.supervisor.id)
        })

        it('should return empty for non-existent run', async () => {
            const msgs = await runtime.getMessages('no-such-run')
            expect(msgs).toEqual([])
        })
    })

    describe('reflectionLoop', () => {
        it('should execute a reflection loop on a task', async () => {
            const run = await runtime.createRun({ supervisorConfig: superCfg, workerConfigs: [workerCfg], initialTask: { description: 'Analyze data', input: 'dataset' } })
            const taskId = run.tasks[0].id

            const result = await runtime.reflectionLoop(run.runId, taskId)

            expect(result.original).toBe('dataset')
            expect(result.reflection).toContain('[reflection]')
            expect(result.improved).toContain('[improved]')
        })

        it('should throw for non-existent run', async () => {
            await expect(runtime.reflectionLoop('bad-run', 'bad-task')).rejects.toThrow('Run bad-run not found')
        })

        it('should throw for non-existent task', async () => {
            const run = await runtime.createRun({ supervisorConfig: superCfg, workerConfigs: [workerCfg], initialTask: { description: 'T', input: 'i' } })

            await expect(runtime.reflectionLoop(run.runId, 'no-such-task')).rejects.toThrow('Task no-such-task not found')
        })
    })
})
