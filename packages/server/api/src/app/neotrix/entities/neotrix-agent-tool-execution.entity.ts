// packages/server/api/src/app/neotrix/entities/neotrix-agent-tool-execution.entity.ts
// Phase 8.5: Idempotency record for every tool execution.

import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm'
import { ntId } from '@neotrix/shared'

@Entity('neotrix_agent_tool_execution')
@Index('idx_neotrix_tool_exec_idempotency_key', ['idempotencyKey'], { unique: true })
@Index('idx_neotrix_tool_exec_run_id', ['runId'])
export class NeotrixAgentToolExecution {
    @PrimaryColumn({ type: 'varchar', length: 21 })
    id: string

    @Column({ type: 'varchar' })
    runId: string

    @Column({ type: 'varchar' })
    nodeId: string

    @Column({ type: 'varchar', unique: true })
    idempotencyKey: string

    @Column({ type: 'varchar', default: 'pending' })
    status: 'pending' | 'completed' | 'failed'

    @Column({ type: 'jsonb', nullable: true })
    result?: Record<string, any>

    @Column({ type: 'text', nullable: true })
    error?: string

    @Column({ type: 'int', default: 0 })
    attemptCount: number

    @CreateDateColumn({ type: 'timestamp with time zone' })
    created: string

    @UpdateDateColumn({ type: 'timestamp with time zone' })
    updated: string

    constructor() {
        this.id = ntId()
        this.runId = ''
        this.nodeId = ''
        this.idempotencyKey = ''
        this.status = 'pending'
        this.attemptCount = 0
        this.created = new Date().toISOString()
        this.updated = new Date().toISOString()
    }
}
