import { Static, Type } from '@sinclair/typebox'
import { BaseModelSchema } from '../common'
import { NtId } from '../common/id-generator'
import { PopulatedFlow } from '../flows/flow'

export type McpId = NtId

export const MCP_TRIGGER_PIECE_NAME = '@neotrix/piece-mcp'

export enum McpServerStatus {
    ENABLED = 'ENABLED',
    DISABLED = 'DISABLED',
}

export const McpServer = Type.Object({
    ...BaseModelSchema,
    projectId: NtId,
    status: Type.Enum(McpServerStatus),
    token: NtId,
})

export const PopulatedMcpServer = Type.Composite([McpServer, Type.Object({
    flows: Type.Array(PopulatedFlow),
})])
export type PopulatedMcpServer = Static<typeof PopulatedMcpServer>

export type McpServer = Static<typeof McpServer>


export const UpdateMcpServerRequest = Type.Object({
    status: Type.Enum(McpServerStatus),
})

export type UpdateMcpServerRequest = Static<typeof UpdateMcpServerRequest>
