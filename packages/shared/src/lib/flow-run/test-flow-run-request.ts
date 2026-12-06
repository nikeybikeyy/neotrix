import { Static, Type } from '@sinclair/typebox'
import { NtId } from '../common/id-generator'
import { FlowRunStatus } from './execution/flow-execution'
import { FlowRetryStrategy } from './flow-run'

export const TestFlowRunRequestBody = Type.Object({
    flowVersionId: NtId,
})

export type TestFlowRunRequestBody = Static<typeof TestFlowRunRequestBody>

export const RetryFlowRequestBody = Type.Object({
    strategy: Type.Enum(FlowRetryStrategy),
    projectId: NtId,
})

export type RetryFlowRequestBody = Static<typeof RetryFlowRequestBody>


export const BulkActionOnRunsRequestBody = Type.Object({
    projectId: NtId,
    flowRunIds: Type.Optional(Type.Array(NtId)),
    excludeFlowRunIds: Type.Optional(Type.Array(NtId)),
    strategy: Type.Enum(FlowRetryStrategy),
    status: Type.Optional(Type.Array(Type.Enum(FlowRunStatus))),
    flowId: Type.Optional(Type.Array(NtId)),
    createdAfter: Type.Optional(Type.String()),
    createdBefore: Type.Optional(Type.String()),
    failedStepName: Type.Optional(Type.String()),
})

export type BulkActionOnRunsRequestBody = Static<typeof BulkActionOnRunsRequestBody>

export const BulkCancelFlowRequestBody = Type.Object({
    projectId: NtId,
    flowRunIds: Type.Optional(Type.Array(NtId)),
    excludeFlowRunIds: Type.Optional(Type.Array(NtId)),
    status: Type.Optional(Type.Array(Type.Union([
        Type.Literal(FlowRunStatus.PAUSED),
        Type.Literal(FlowRunStatus.QUEUED),
    ]))),
    flowId: Type.Optional(Type.Array(NtId)),
    createdAfter: Type.Optional(Type.String()),
    createdBefore: Type.Optional(Type.String()),
})

export type BulkCancelFlowRequestBody = Static<typeof BulkCancelFlowRequestBody>

export const BulkArchiveActionOnRunsRequestBody = Type.Object({
    projectId: NtId,
    flowRunIds: Type.Optional(Type.Array(NtId)),
    excludeFlowRunIds: Type.Optional(Type.Array(NtId)),
    status: Type.Optional(Type.Array(Type.Enum(FlowRunStatus))),
    flowId: Type.Optional(Type.Array(NtId)),
    createdAfter: Type.Optional(Type.String()),
    createdBefore: Type.Optional(Type.String()),
    failedStepName: Type.Optional(Type.String()),
})

export type BulkArchiveActionOnRunsRequestBody = Static<typeof BulkArchiveActionOnRunsRequestBody>
