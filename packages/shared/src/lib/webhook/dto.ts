import { Static, Type } from '@sinclair/typebox'
import { NtId } from '../common/id-generator'

export const WebhookUrlParams = Type.Object({
    flowId: NtId,
})

export type WebhookUrlParams = Static<typeof WebhookUrlParams>
