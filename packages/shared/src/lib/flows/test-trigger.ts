import { Static, Type } from '@sinclair/typebox'
import { NtId } from '../common/id-generator'

export enum TriggerTestStrategy {
    SIMULATION = 'SIMULATION',
    TEST_FUNCTION = 'TEST_FUNCTION',
}

export const TestTriggerRequestBody = Type.Object({
    projectId: NtId,
    flowId: NtId,
    flowVersionId: NtId,
    testStrategy: Type.Enum(TriggerTestStrategy),
})

export type TestTriggerRequestBody = Static<typeof TestTriggerRequestBody>


export const CancelTestTriggerRequestBody = Type.Object({
    projectId: NtId,
    flowId: NtId,
})

export type CancelTestTriggerRequestBody = Static<typeof CancelTestTriggerRequestBody>
