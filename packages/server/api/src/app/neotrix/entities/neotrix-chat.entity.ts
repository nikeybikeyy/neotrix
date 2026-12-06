import { EntitySchema } from 'typeorm'
import { NeotrixChatSession, NeotrixChatMessage } from '@neotrix/shared'
import { BaseColumnSchemaPart } from '../../database/database-common'

export interface NeotrixChatSessionSchema extends NeotrixChatSession {
    messages: NeotrixChatMessage[]
}

export interface NeotrixChatMessageSchema extends NeotrixChatMessage {
    session: NeotrixChatSession
}

export const NeotrixChatSessionEntity = new EntitySchema<NeotrixChatSessionSchema>({
    name: 'neotrix_chat_session',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        projectId: {
            type: String,
        },
        userId: {
            type: String,
        },
        title: {
            type: String,
            nullable: true,
        },
        created: {
            ...BaseColumnSchemaPart.created,
        },
        updated: {
            ...BaseColumnSchemaPart.updated,
        }
    },
    indices: [
        {
            name: 'idx_neotrix_chat_session_project_id',
            columns: ['projectId'],
        },
        {
            name: 'idx_neotrix_chat_session_user_id',
            columns: ['userId'],
        },
    ],
})

export const NeotrixChatMessageEntity = new EntitySchema<NeotrixChatMessageSchema>({
    name: 'neotrix_chat_message',
    columns: {
        id: {
            ...BaseColumnSchemaPart.id,
        },
        sessionId: {
            type: String,
        },
        role: {
            type: String, // 'user' | 'assistant'
        },
        content: {
            type: 'text',
        },
        created: {
            ...BaseColumnSchemaPart.created,
        }
    },
    indices: [
        {
            name: 'idx_neotrix_chat_message_session_id',
            columns: ['sessionId'],
        },
    ],
    relations: {
        session: {
            type: 'many-to-one',
            target: 'neotrix_chat_session',
            joinColumn: {
                name: 'sessionId',
                referencedColumnName: 'id',
            },
            onDelete: 'CASCADE',
        },
    },
})
