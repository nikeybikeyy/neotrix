// packages/server/api/src/app/neotrix/workflow-state-machine.ts
// Phase F2: Strict Workflow State Machine
//
// All state transitions must go through this module.
// Invalid transitions throw immediately.
// Every transition is logged with timestamp and actor.

import { FastifyBaseLogger } from 'fastify'

export type RunStatus =
    | 'PENDING'
    | 'RUNNING'
    | 'WAITING_FOR_INPUT'
    | 'COMPLETED'
    | 'FAILED'
    | 'EXPIRED'
    | 'CANCELLED'

interface StateTransition {
    from: RunStatus
    to: RunStatus
    actor: string
    timestamp: string
    reason?: string
}

// ─── Allowed Transitions ────────────────────────────────────────────────────

const ALLOWED_TRANSITIONS: Record<RunStatus, RunStatus[]> = {
    PENDING:            ['RUNNING', 'CANCELLED'],
    RUNNING:            ['WAITING_FOR_INPUT', 'COMPLETED', 'FAILED', 'CANCELLED'],
    WAITING_FOR_INPUT:  ['RUNNING', 'EXPIRED', 'CANCELLED'],
    COMPLETED:          [],  // terminal
    FAILED:             [],  // terminal
    EXPIRED:            [],  // terminal
    CANCELLED:          [],  // terminal
}

// ─── State Machine ──────────────────────────────────────────────────────────

export class WorkflowStateMachine {
    private readonly transitions: StateTransition[] = []

    constructor(
        private currentStatus: RunStatus,
        private readonly log: FastifyBaseLogger,
    ) {}

    get status(): RunStatus {
        return this.currentStatus
    }

    get transitionHistory(): StateTransition[] {
        return [...this.transitions]
    }

    canTransitionTo(targetStatus: RunStatus): boolean {
        return ALLOWED_TRANSITIONS[this.currentStatus].includes(targetStatus)
    }

    /**
     * Attempt a state transition. Throws if invalid.
     * Returns the transition record for audit logging.
     */
    transition(
        targetStatus: RunStatus,
        actor: string,
        reason?: string,
    ): StateTransition {
        if (!this.canTransitionTo(targetStatus)) {
            const allowed = ALLOWED_TRANSITIONS[this.currentStatus].join(', ') || 'NONE (terminal)'
            throw new Error(
                `[StateMachine] Invalid transition: ${this.currentStatus} → ${targetStatus}. ` +
                `Allowed from ${this.currentStatus}: [${allowed}]. Actor: ${actor}`,
            )
        }

        const record: StateTransition = {
            from: this.currentStatus,
            to: targetStatus,
            actor,
            timestamp: new Date().toISOString(),
            reason,
        }

        this.log.info(
            { from: record.from, to: record.to, actor, reason },
            '[StateMachine] State transition',
        )

        this.transitions.push(record)
        this.currentStatus = targetStatus
        return record
    }

    /**
     * Check if the current status is terminal (no further transitions possible).
     */
    isTerminal(): boolean {
        return ALLOWED_TRANSITIONS[this.currentStatus].length === 0
    }

    /**
     * Check if the run is waiting for human input.
     */
    isWaitingForInput(): boolean {
        return this.currentStatus === 'WAITING_FOR_INPUT'
    }

    /**
     * Serialize the state machine for DB persistence.
     */
    toJSON(): { status: RunStatus; transitions: StateTransition[] } {
        return {
            status: this.currentStatus,
            transitions: this.transitions,
        }
    }

    /**
     * Restore a state machine from DB record.
     */
    static fromJSON(
        data: { status: RunStatus; transitions?: StateTransition[] },
        log: FastifyBaseLogger,
    ): WorkflowStateMachine {
        const sm = new WorkflowStateMachine(data.status, log)
        if (data.transitions) {
            sm.transitions.push(...data.transitions)
        }
        return sm
    }
}

// ─── Helper: Validate status string ─────────────────────────────────────────

const VALID_STATUSES: RunStatus[] = [
    'PENDING', 'RUNNING', 'WAITING_FOR_INPUT',
    'COMPLETED', 'FAILED', 'EXPIRED', 'CANCELLED',
]

export function isValidRunStatus(status: string): status is RunStatus {
    return VALID_STATUSES.includes(status as RunStatus)
}

export function assertValidRunStatus(status: string): asserts status is RunStatus {
    if (!isValidRunStatus(status)) {
        throw new Error(`[StateMachine] Invalid run status: "${status}". Valid: ${VALID_STATUSES.join(', ')}`)
    }
}
