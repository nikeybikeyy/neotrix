// packages/server/api/src/app/neotrix/entities/neotrix-agent-run.entity.ts
// Phase 8: Durable AgentRun execution record for the distributed execution engine.

import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm'
import { ntId } from '@neotrix/shared'

@Entity('neotrix_agent_run')
@Index('idx_neotrix_agent_run_agent_id', ['agentId'])
@Index('idx_neotrix_agent_run_status', ['status'])
export class NeotrixAgentRunEntity {
    @PrimaryColumn({ type: 'varchar', length: 21 })
    id: string

    @Column({ type: 'varchar' })
    agentId: string

    @Column({ type: 'varchar' })
    compiledFlowVersionId: string

    @Column({ type: 'varchar', default: 'PENDING' })
    status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'WAITING_FOR_INPUT' | 'EXPIRED' | 'CANCELLED'

    @Column({ type: 'jsonb', nullable: true })
    input?: any

    @Column({ type: 'text', nullable: true })
    contextStr?: string

    @Column({ type: 'jsonb', default: [] })
    logs: any[]

    @Column({ type: 'jsonb', nullable: true })
    metrics?: any

    @Column({ type: 'varchar', nullable: true })
    jobId?: string

    @Column({ type: 'timestamp with time zone', nullable: true })
    startedAt?: string

    @Column({ type: 'timestamp with time zone', nullable: true })
    completedAt?: string

    // Phase 9: Runtime Model Telemetry & Determinism
    @Column({ type: 'varchar', nullable: true })
    selectedModel?: string

    @Column({ type: 'jsonb', default: [] })
    attemptedModels: string[]

    @Column({ type: 'varchar', nullable: true })
    finalModelUsed?: string

    // Phase 9.5: Smart Routing Audit Trail
    @Column({ type: 'varchar', nullable: true })
    routingDecision?: string

    @Column({ type: 'varchar', nullable: true })
    reason?: string

    @Column({ type: 'numeric', nullable: true })
    estimatedCost?: number

    @Column({ type: 'varchar', nullable: true })
    routingHash?: string

    // Phase 14: Engine State Management Extensions
    @Column({ type: 'int', default: 0 })
    currentStepIndex: number

    @Column({ type: 'jsonb', default: [] })
    completedSteps: string[]

    @Column({ type: 'varchar', nullable: true })
    waitingStepId?: string

    @Column({ type: 'jsonb', nullable: true })
    waitingPayload?: any

    @Column({ type: 'timestamp with time zone', nullable: true })
    resumedAt?: string

    @Column({ type: 'varchar', nullable: true })
    resumedBy?: string

    @Column({ type: 'timestamp with time zone', nullable: true })
    expiresAt?: string

    @Column({ type: 'int', default: 1 })
    version: number

    @CreateDateColumn({ type: 'timestamp with time zone' })
    created: string

    @UpdateDateColumn({ type: 'timestamp with time zone' })
    updated: string

    constructor() {
        this.id = ntId()
        this.agentId = ''
        this.compiledFlowVersionId = ''
        this.status = 'PENDING'
        this.logs = []
        this.currentStepIndex = 0
        this.completedSteps = []
        this.version = 1
        this.attemptedModels = []
        this.created = new Date().toISOString()
        this.updated = new Date().toISOString()
    }
}
