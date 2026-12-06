import { MODEL_REGISTRY } from './model-registry';


export type TaskType = 'chat' | 'reasoning' | 'tool_call' | 'vision';
export type RoutingPriority = 'speed' | 'quality' | 'cost';

export interface SmartRouterInput {
  taskType: TaskType;
  inputLength: number;
  requiresVision?: boolean;
  priority: RoutingPriority;
  expectedOutputTokens: number;
  budgetUtilization?: number; // 0.0 to 1.0+ (percentage of budget used)
  hardCap?: boolean; // If true, block requests when utilization >= 1.0
}

export interface SmartRouterOutput {
  selectedModel: string;
  reason: string;
  estimatedCost: number;
  routingHash: string;
}

/**
 * Deterministic model selection minimizing cost without degrading performance bounds.
 */
export function smartModelRouter(input: SmartRouterInput): SmartRouterOutput {
  // Determinism Rule Check
  const hashString = `${input.taskType}-${input.inputLength}-${Boolean(input.requiresVision)}-${input.priority}-${input.expectedOutputTokens}`;
  // Simple 32-bit isomorphic deterministic hash
  let hash = 0;
  for (let i = 0; i < hashString.length; i++) {
      hash = ((hash << 5) - hash) + hashString.charCodeAt(i);
      hash |= 0;
  }
  // routingHash is used as an audit trail to prove deterministic selection, 
  // and in the future, as a semantic intent cache key for identical queries.
  const routingHash = Math.abs(hash).toString(16);

  // Filter available bounds
  let availableModels = Object.values(MODEL_REGISTRY).filter(m => m.isAvailable !== false);

  if (availableModels.length === 0) {
    throw new Error('SMART_ROUTER: Zero models available internally in the central registry.');
  }

  // Vision Rule Filter
  if (input.requiresVision) {
    availableModels = availableModels.filter(m => m.category === 'vlm');
  }

  let selected = availableModels[0];
  let reason = '';

  if (input.budgetUtilization !== undefined && input.budgetUtilization >= 1.0 && input.hardCap) {
    throw new Error(`429 HARD_SPEND_LIMIT: This workspace has exceeded its hard budget cap (${(input.budgetUtilization * 100).toFixed(1)}%).`);
  }

  // Budget Constraint (Downgrade) Rule
  const isBudgetConstrained = input.budgetUtilization !== undefined && input.budgetUtilization >= 0.8;
  const effectivePriority = isBudgetConstrained ? 'cost' : input.priority;

  if (input.requiresVision && availableModels.some(m => m.category === 'vlm')) {
    // Force Vision
    selected = availableModels.find(m => m.id === 'openai/gpt-4o') || availableModels[0];
    reason = 'Task strictly requires visual recognition capable matrices (VLM).';
  } else if (isBudgetConstrained) {
    // Force Downgrade due to budget > 80%
    const cheapFastModels = availableModels.filter(m => m.costPer1kTokens <= 1).sort((a, b) => a.costPer1kTokens - b.costPer1kTokens);
    selected = cheapFastModels.length > 0 ? cheapFastModels[0] : availableModels.sort((a, b) => a.costPer1kTokens - b.costPer1kTokens)[0];
    reason = `Downgraded to lowest operational cost model due to budget constraint (>80% used: ${(input.budgetUtilization! * 100).toFixed(1)}%).`;
  } else if (input.taskType === 'tool_call') {
    // Tool calls demand high-stability formatting (Sonnet/Pro typically are flawless)
    selected = availableModels.find(m => m.id === 'anthropic/claude-3.5-sonnet') || availableModels.find(m => m.id === 'google/gemini-1.5-pro') || availableModels[0];
    reason = 'High-stability reasoning required for deterministic Tool / API execution hooks.';
  } else if (input.taskType === 'reasoning' || effectivePriority === 'quality') {
    // General logical reasoning -> Strongest model
    selected = availableModels.find(m => m.id === 'anthropic/claude-3.5-sonnet') || availableModels.find(m => m.id === 'google/gemini-1.5-pro') || availableModels[0];
    reason = 'Task priority demands maximum logic adherence over execution cost.';
  } else if (effectivePriority === 'speed') {
    // Speed optimization (Haiku / Flash)
    const cheapFastModels = availableModels.filter(m => m.costPer1kTokens <= 1).sort((a, b) => a.costPer1kTokens - b.costPer1kTokens);
    selected = cheapFastModels.length > 0 ? cheapFastModels[0] : availableModels[0];
    reason = 'Optimizing for minimal latency responses directly proportional to lower tier model footprints.';
  } else {
    // Default / Cost focus (Simple Chat)
    const sortedByCost = availableModels.sort((a, b) => a.costPer1kTokens - b.costPer1kTokens);
    selected = sortedByCost[0];
    reason = 'Task is trivial chat. Selected the lowest operational cost model available.';
  }

  // 4. Cost Calculation (Estimated total processing threshold footprint)
  const estimatedCost = ((input.inputLength + input.expectedOutputTokens) * selected.costPer1kTokens) / 1000;

  return {
    selectedModel: selected.id,
    reason,
    estimatedCost,
    routingHash
  };
}
