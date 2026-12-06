import { Static, Type } from '@sinclair/typebox'
import { TriggerUpdateStatusErrorParams } from '../common/neotrix-error'
import { PopulatedFlow } from '../flows/flow'
import { StepRunResponse } from '../flows/sample-data'

export enum WebsocketClientEvent {
    TEST_FLOW_RUN_STARTED = 'TEST_FLOW_RUN_STARTED',
    TEST_STEP_FINISHED = 'TEST_STEP_FINISHED',
    TEST_STEP_PROGRESS = 'TEST_STEP_PROGRESS',
    REFRESH_PIECE = 'REFRESH_PIECE',
    FLOW_RUN_PROGRESS = 'FLOW_RUN_PROGRESS',
    TODO_CHANGED = 'TODO_CHANGED',
    TODO_ACTIVITY_CHANGED = 'TODO_ACTIVITY_CHANGED',
    TODO_ACTIVITY_CREATED = 'TODO_ACTIVITY_CREATED',
    FLOW_STATUS_UPDATED = 'FLOW_STATUS_UPDATED',
    // Agent Task Events
    AGENT_TASK_CREATED = 'AGENT_TASK_CREATED',
    AGENT_TASK_UPDATED = 'AGENT_TASK_UPDATED',
    AGENT_TASK_EXECUTION = 'AGENT_TASK_EXECUTION',
    AGENT_DAG_COMPILED = 'AGENT_DAG_COMPILED',
    // Collaboration Events
    USER_JOINED = 'USER_JOINED',
    USER_LEFT = 'USER_LEFT',
    CURSOR_MOVED = 'CURSOR_MOVED',
    NODE_SELECTED = 'NODE_SELECTED',
}

export type FlowStatusUpdatedResponse = {
    flow: PopulatedFlow
    error: TriggerUpdateStatusErrorParams | undefined
}

export const TodoChanged = Type.Object({
    todoId: Type.String(),
})

export type TodoChanged = Static<typeof TodoChanged>


export const TodoActivityChanged = Type.Object({
    activityId: Type.String(),  
    todoId: Type.String(),
    content: Type.String(),

})

export type TodoActivityChanged = Static<typeof TodoActivityChanged>

export const TodoActivityCreated = Type.Object({
    todoId: Type.String(),
})

export type TodoActivityCreated = Static<typeof TodoActivityCreated>

export type EmitTestStepProgressRequest = StepRunResponse & { projectId: string }

export enum WebsocketServerEvent {
    TEST_FLOW_RUN = 'TEST_FLOW_RUN',
    CONNECT = 'CONNECT',
    FETCH_WORKER_SETTINGS = 'FETCH_WORKER_SETTINGS',
    DISCONNECT = 'DISCONNECT',
    WORKER_HEALTHCHECK = 'WORKER_HEALTHCHECK',
    EMIT_TEST_STEP_PROGRESS = 'EMIT_TEST_STEP_PROGRESS',
    EMIT_TEST_STEP_FINISHED = 'EMIT_TEST_STEP_FINISHED',
    // Collaboration Events
    JOIN_BUILDER = 'JOIN_BUILDER',
    LEAVE_BUILDER = 'LEAVE_BUILDER',
    CURSOR_MOVED = 'CURSOR_MOVED',
    NODE_SELECTED = 'NODE_SELECTED',
}

export * from './socket-utils'
