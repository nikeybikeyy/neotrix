import { FastifyBaseLogger } from 'fastify';

export interface ExecutionPolicyRequest {
    operatorId: string;
    workspaceId: string;
    actionType: string;
    integrationName: string;
    payload: Record<string, any>;
    confidenceScore: number;
}

export interface PolicyEvaluationResult {
    isApproved: boolean;
    reason: string;
    requiresHumanVerification?: boolean;
}

/**
 * Execution Governance Layer.
 * 
 * As autonomy increases, policy-aware execution is mandatory.
 * This engine validates actions against financial, destructive, and organizational limits
 * BEFORE the tool is executed.
 */
export class ExecutionPolicyEngine {
    constructor(private readonly log: FastifyBaseLogger) {}

    /**
     * Evaluates an intended autonomous action against organizational governance policies.
     */
    public async evaluateAction(request: ExecutionPolicyRequest): Promise<PolicyEvaluationResult> {
        this.log.info({ operatorId: request.operatorId, action: request.actionType }, '[PolicyEngine] Evaluating autonomous action');

        // 1. Detect Destructive Actions
        if (request.actionType.toLowerCase().includes('delete') || request.actionType.toLowerCase().includes('drop')) {
            if (request.confidenceScore < 0.95) {
                return {
                    isApproved: false,
                    reason: `Blocked: Destructive action attempted with insufficient confidence (${request.confidenceScore}). Minimum 0.95 required.`,
                    requiresHumanVerification: true,
                };
            }
        }

        // 2. Financial Operation Safeguards
        if (['stripe', 'paypal', 'bank'].includes(request.integrationName.toLowerCase())) {
            const amount = request.payload?.amount || 0;
            // E.g., any transaction over $5,000 requires human approval
            if (amount > 5000) {
                return {
                    isApproved: false,
                    reason: `Blocked: Financial transaction exceeds autonomous threshold of $5000. Amount: $${amount}.`,
                    requiresHumanVerification: true,
                };
            }
        }

        // 3. Hallucination / Impossible API Checks
        // If an operator tries to call a method that doesn't exist on the schema contract
        if (request.actionType === 'UNKNOWN_CAPABILITY') {
            return {
                isApproved: false,
                reason: `Blocked: Operator hallucinated an unregistered capability.`,
                requiresHumanVerification: false,
            };
        }

        // Action is safe to proceed
        return {
            isApproved: true,
            reason: 'Action passed all governance policy checks.',
        };
    }
}
