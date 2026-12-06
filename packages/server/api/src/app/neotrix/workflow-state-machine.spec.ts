import { WorkflowStateMachine, isValidRunStatus, assertValidRunStatus } from './workflow-state-machine';

describe('WorkflowStateMachine', () => {
    let mockLog: any;

    beforeEach(() => {
        mockLog = { info: jest.fn(), warn: jest.fn(), error: jest.fn() };
    });

    describe('initialization', () => {
        it('should initialize with PENDING state', () => {
            const sm = new WorkflowStateMachine('PENDING', mockLog);
            expect(sm.status).toBe('PENDING');
            expect(sm.transitionHistory.length).toBe(0);
        });

        it('should initialize with any valid state', () => {
            const sm = new WorkflowStateMachine('COMPLETED', mockLog);
            expect(sm.status).toBe('COMPLETED');
        });
    });

    describe('valid transitions', () => {
        it('should allow PENDING -> RUNNING', () => {
            const sm = new WorkflowStateMachine('PENDING', mockLog);
            expect(sm.canTransitionTo('RUNNING')).toBe(true);
            sm.transition('RUNNING', 'system');
            expect(sm.status).toBe('RUNNING');
        });

        it('should allow PENDING -> CANCELLED', () => {
            const sm = new WorkflowStateMachine('PENDING', mockLog);
            expect(sm.canTransitionTo('CANCELLED')).toBe(true);
            sm.transition('CANCELLED', 'user');
            expect(sm.status).toBe('CANCELLED');
        });

        it('should allow RUNNING -> WAITING_FOR_INPUT', () => {
            const sm = new WorkflowStateMachine('RUNNING', mockLog);
            expect(sm.canTransitionTo('WAITING_FOR_INPUT')).toBe(true);
            sm.transition('WAITING_FOR_INPUT', 'system');
            expect(sm.status).toBe('WAITING_FOR_INPUT');
        });

        it('should allow RUNNING -> COMPLETED', () => {
            const sm = new WorkflowStateMachine('RUNNING', mockLog);
            sm.transition('COMPLETED', 'system');
            expect(sm.status).toBe('COMPLETED');
        });

        it('should allow RUNNING -> FAILED', () => {
            const sm = new WorkflowStateMachine('RUNNING', mockLog);
            sm.transition('FAILED', 'system', 'Step error');
            expect(sm.status).toBe('FAILED');
        });

        it('should allow RUNNING -> CANCELLED', () => {
            const sm = new WorkflowStateMachine('RUNNING', mockLog);
            sm.transition('CANCELLED', 'admin');
            expect(sm.status).toBe('CANCELLED');
        });

        it('should allow WAITING_FOR_INPUT -> RUNNING (resume)', () => {
            const sm = new WorkflowStateMachine('WAITING_FOR_INPUT', mockLog);
            sm.transition('RUNNING', 'user', 'Approved');
            expect(sm.status).toBe('RUNNING');
        });

        it('should allow WAITING_FOR_INPUT -> EXPIRED', () => {
            const sm = new WorkflowStateMachine('WAITING_FOR_INPUT', mockLog);
            sm.transition('EXPIRED', 'system', 'Timeout');
            expect(sm.status).toBe('EXPIRED');
        });

        it('should allow WAITING_FOR_INPUT -> CANCELLED', () => {
            const sm = new WorkflowStateMachine('WAITING_FOR_INPUT', mockLog);
            sm.transition('CANCELLED', 'admin');
            expect(sm.status).toBe('CANCELLED');
        });
    });

    describe('invalid transitions', () => {
        it('should reject PENDING -> COMPLETED', () => {
            const sm = new WorkflowStateMachine('PENDING', mockLog);
            expect(sm.canTransitionTo('COMPLETED')).toBe(false);
            expect(() => sm.transition('COMPLETED', 'system')).toThrow(/Invalid transition/);
        });

        it('should reject PENDING -> FAILED', () => {
            const sm = new WorkflowStateMachine('PENDING', mockLog);
            expect(sm.canTransitionTo('FAILED')).toBe(false);
        });

        it('should reject PENDING -> EXPIRED', () => {
            const sm = new WorkflowStateMachine('PENDING', mockLog);
            expect(sm.canTransitionTo('EXPIRED')).toBe(false);
        });

        it('should reject PENDING -> WAITING_FOR_INPUT', () => {
            const sm = new WorkflowStateMachine('PENDING', mockLog);
            expect(sm.canTransitionTo('WAITING_FOR_INPUT')).toBe(false);
        });

        it('should reject COMPLETED -> any state', () => {
            const sm = new WorkflowStateMachine('COMPLETED', mockLog);
            expect(sm.canTransitionTo('RUNNING')).toBe(false);
            expect(sm.canTransitionTo('FAILED')).toBe(false);
            expect(sm.canTransitionTo('CANCELLED')).toBe(false);
        });

        it('should reject FAILED -> any state', () => {
            const sm = new WorkflowStateMachine('FAILED', mockLog);
            expect(sm.canTransitionTo('RUNNING')).toBe(false);
            expect(sm.canTransitionTo('COMPLETED')).toBe(false);
        });

        it('should reject EXPIRED -> any state', () => {
            const sm = new WorkflowStateMachine('EXPIRED', mockLog);
            expect(sm.canTransitionTo('RUNNING')).toBe(false);
        });

        it('should reject CANCELLED -> any state', () => {
            const sm = new WorkflowStateMachine('CANCELLED', mockLog);
            expect(sm.canTransitionTo('RUNNING')).toBe(false);
        });
    });

    describe('HITL (Human-in-the-Loop)', () => {
        it('should handle PENDING -> RUNNING -> WAITING_FOR_INPUT -> RUNNING -> COMPLETED', () => {
            const sm = new WorkflowStateMachine('PENDING', mockLog);
            sm.transition('RUNNING', 'system', 'start');
            sm.transition('WAITING_FOR_INPUT', 'system', 'Needs human input');
            expect(sm.isWaitingForInput()).toBe(true);
            sm.transition('RUNNING', 'human_user_id', 'Approved');
            expect(sm.isWaitingForInput()).toBe(false);
            sm.transition('COMPLETED', 'system', 'All steps done');
            expect(sm.status).toBe('COMPLETED');
        });
    });

    describe('terminal states', () => {
        it('should mark COMPLETED as terminal', () => {
            const sm = new WorkflowStateMachine('COMPLETED', mockLog);
            expect(sm.isTerminal()).toBe(true);
        });

        it('should mark FAILED as terminal', () => {
            const sm = new WorkflowStateMachine('FAILED', mockLog);
            expect(sm.isTerminal()).toBe(true);
        });

        it('should mark EXPIRED as terminal', () => {
            const sm = new WorkflowStateMachine('EXPIRED', mockLog);
            expect(sm.isTerminal()).toBe(true);
        });

        it('should mark CANCELLED as terminal', () => {
            const sm = new WorkflowStateMachine('CANCELLED', mockLog);
            expect(sm.isTerminal()).toBe(true);
        });

        it('should not mark PENDING as terminal', () => {
            const sm = new WorkflowStateMachine('PENDING', mockLog);
            expect(sm.isTerminal()).toBe(false);
        });

        it('should not mark RUNNING as terminal', () => {
            const sm = new WorkflowStateMachine('RUNNING', mockLog);
            expect(sm.isTerminal()).toBe(false);
        });

        it('should not mark WAITING_FOR_INPUT as terminal', () => {
            const sm = new WorkflowStateMachine('WAITING_FOR_INPUT', mockLog);
            expect(sm.isTerminal()).toBe(false);
        });
    });

    describe('serialization', () => {
        it('should serialize to JSON', () => {
            const sm = new WorkflowStateMachine('RUNNING', mockLog);
            sm.transition('COMPLETED', 'system');
            const json = sm.toJSON();
            expect(json.status).toBe('COMPLETED');
            expect(json.transitions).toHaveLength(1);
            expect(json.transitions[0].from).toBe('RUNNING');
            expect(json.transitions[0].to).toBe('COMPLETED');
        });

        it('should restore from JSON', () => {
            const timestamp = new Date().toISOString();
            const sm = WorkflowStateMachine.fromJSON({
                status: 'WAITING_FOR_INPUT',
                transitions: [
                    { from: 'PENDING', to: 'RUNNING', actor: 'system', reason: 'Start', timestamp },
                    { from: 'RUNNING', to: 'WAITING_FOR_INPUT', actor: 'system', reason: 'Input needed', timestamp },
                ],
            }, mockLog);

            expect(sm.status).toBe('WAITING_FOR_INPUT');
            expect(sm.transitionHistory.length).toBe(2);
            expect(sm.transitionHistory[0].reason).toBe('Start');
        });

        it('should restore from JSON without transitions', () => {
            const sm = WorkflowStateMachine.fromJSON({ status: 'PENDING' }, mockLog);
            expect(sm.status).toBe('PENDING');
            expect(sm.transitionHistory.length).toBe(0);
        });
    });

    describe('transition metadata', () => {
        it('should record actor and reason', () => {
            const sm = new WorkflowStateMachine('PENDING', mockLog);
            const record = sm.transition('RUNNING', 'test-actor', 'Test reason');
            expect(record.actor).toBe('test-actor');
            expect(record.reason).toBe('Test reason');
            expect(record.from).toBe('PENDING');
            expect(record.to).toBe('RUNNING');
            expect(record.timestamp).toBeDefined();
        });

        it('should log on transition', () => {
            const sm = new WorkflowStateMachine('PENDING', mockLog);
            sm.transition('RUNNING', 'system');
            expect(mockLog.info).toHaveBeenCalledWith(
                expect.objectContaining({ from: 'PENDING', to: 'RUNNING' }),
                '[StateMachine] State transition',
            );
        });
    });
});

describe('isValidRunStatus', () => {
    it('should return true for valid statuses', () => {
        expect(isValidRunStatus('PENDING')).toBe(true);
        expect(isValidRunStatus('RUNNING')).toBe(true);
        expect(isValidRunStatus('WAITING_FOR_INPUT')).toBe(true);
        expect(isValidRunStatus('COMPLETED')).toBe(true);
        expect(isValidRunStatus('FAILED')).toBe(true);
        expect(isValidRunStatus('EXPIRED')).toBe(true);
        expect(isValidRunStatus('CANCELLED')).toBe(true);
    });

    it('should return false for invalid statuses', () => {
        expect(isValidRunStatus('INVALID')).toBe(false);
        expect(isValidRunStatus('')).toBe(false);
        expect(isValidRunStatus('PEN DING')).toBe(false);
    });
});

describe('assertValidRunStatus', () => {
    it('should not throw for valid status', () => {
        expect(() => assertValidRunStatus('RUNNING')).not.toThrow();
    });

    it('should throw for invalid status', () => {
        expect(() => assertValidRunStatus('BOGUS')).toThrow(/Invalid run status/);
    });
});
