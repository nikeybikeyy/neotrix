import { Context } from '@temporalio/activity';
import { getPrismaClient } from '../../lib/prisma/prisma-service';
import { resolveAIProvider } from '../resolve-ai-provider';
import { projectService } from '../../project/project-service';
import { openRouterService, type ToolDefinition } from '../openrouter.service';
import { toolExecutor } from '../tool-executor';
import { buildDeterminizedContext } from '../agent-context-engine';
import { buildOpenRouterTools } from '../capability-schemas';
import { costControlService } from '../../ai-platform/cost-controls/cost-controls.service';

export async function resolveCapabilitiesActivity(params: {
    agentId: string;
    projectId: string;
    inputString?: string;
    deterministicModelOverride?: string;
}) {
    const { agentId, projectId, inputString } = params;
    const agentRepo = getPrismaClient().aIAgent;
    const agent = await agentRepo.findFirstOrThrow({ where: { id: agentId } as any });
    const platformId = await projectService.getPlatformId(projectId);
    
    // Just mapping out the tools available
    const tools = buildOpenRouterTools(agent.skills);
    
    let currentModel = agent.model || 'google/gemini-flash-1.5';
    let routingDecision: string | undefined;
    let reason: string | undefined;
    let estimatedCost: number | undefined;
    let routingHash: string | undefined;

    if (currentModel === 'auto' && !params.deterministicModelOverride && inputString) {
        const { smartModelRouter } = await import('@neotrix/shared');
        const taskType = tools.length > 0 ? 'tool_call' : (inputString.length > 2000 ? 'reasoning' : 'chat');
        const requiresVision = inputString.includes('data:image/');
        
        // Fetch current workspace budget
        const budgets = await costControlService(console as any).listBudgets('workspace', projectId);
        const activeBudget = budgets[0]; // Assuming first is active
        
        let budgetUtilization = 0;
        let hardCap = false;
        
        if (activeBudget) {
            budgetUtilization = activeBudget.monthlyBudgetUsd > 0 
                ? (activeBudget.spentUsd / activeBudget.monthlyBudgetUsd) 
                : 0;
            hardCap = activeBudget.hardCap;
        }

        const routeResult = smartModelRouter({
            taskType,
            inputLength: Math.ceil(inputString.length / 4),
            requiresVision,
            priority: 'cost',
            expectedOutputTokens: 1000,
            budgetUtilization,
            hardCap
        });

        currentModel = routeResult.selectedModel;
        routingDecision = routeResult.selectedModel;
        reason = routeResult.reason;
        estimatedCost = routeResult.estimatedCost;
        routingHash = routeResult.routingHash;
    }

    if (params.deterministicModelOverride) {
        currentModel = params.deterministicModelOverride;
    }
    
    return {
        tools,
        platformId,
        currentModel,
        routingDecision,
        reason,
        estimatedCost,
        routingHash
    };
}

export async function buildContextActivity(params: {
    agentId: string;
    projectId: string;
    sessionId?: string;
}) {
    const agentRepo = getPrismaClient().aIAgent;
    const agent = await agentRepo.findFirstOrThrow({ where: { id: params.agentId } as any });
    
    // Freezes context deterministically
    const { contextStr } = await buildDeterminizedContext({ 
        agent, 
        projectId: params.projectId, 
        sessionId: params.sessionId 
    });
    
    return { contextStr };
}

export async function llmCallActivity(params: {
    model: string;
    messages: Array<Record<string, unknown>>;
    tools?: ToolDefinition[];
    deterministicModelOverride?: string;
    simulate503?: boolean;
}) {
    // We rely on the LLM provider to be mostly stateless, but we can't guarantee idempotent completion from the exact same prompt unless we use specific seeds. 
    // However, Temporal will retry this if it fails, which is fine since it's a read-only generation until a tool call happens.
    
    const payload: Record<string, unknown> = {
        model: params.model,
        messages: params.messages,
        tools: params.tools && params.tools.length > 0 ? params.tools : undefined,
    };
    
    if (params.simulate503) {
        payload.simulate503 = true;
    }
    
    const response = await openRouterService.chat(
        payload as unknown as Parameters<typeof openRouterService.chat>[0],
        undefined,
        params.deterministicModelOverride
    );
    
    return response;
}

export async function executeToolActivity(params: {
    projectId: string;
    platformId: string;
    toolName: string;
    input: Record<string, unknown>;
    agentId: string;
    runId: string;
    nodeId: string;
}) {
    // This is the CRITICAL point of idempotency!
    // Temporal guarantees this Activity executes At-Least-Once.
    // Our existing safeToolExecution in agent-worker-execution.ts had its own idempotency checks.
    // We can rely on Temporal's Activity retries, BUT we must ensure the tool executor itself doesn't double-fire side-effects on resume.
    // Temporal's Activity Context handles deduplication if the worker crashes AFTER execution but BEFORE reporting completion.
    
    const info = Context.current().info;
    
    // We pass Temporal's Activity ID down to the executor if needed for explicit idempotency keys.
    const idempotencyKey = info.activityId;
    
    // We simulate logging internally, or emit via pubsub
    const result = await toolExecutor(console as any).executeTool({
        projectId: params.projectId,
        platformId: params.platformId,
        toolName: params.toolName,
        input: params.input,
        agentId: params.agentId,
        runId: params.runId,
    });
    
    return result;
}

export async function updateRunStatusActivity(params: {
    runId: string;
    status: string;
    error?: string;
    selectedModel?: string;
    attemptedModels?: string[];
    finalModelUsed?: string;
}) {
    const runRepo = getPrismaClient().agentRun;
    const updateData: any = { status: params.status, updated: new Date().toISOString() };
    
    if (params.status === 'RUNNING') updateData.startedAt = new Date().toISOString();
    if (params.status === 'COMPLETED' || params.status === 'FAILED') updateData.completedAt = new Date().toISOString();
    
    if (params.selectedModel) updateData.selectedModel = params.selectedModel;
    if (params.attemptedModels) updateData.attemptedModels = params.attemptedModels;
    if (params.finalModelUsed) updateData.finalModelUsed = params.finalModelUsed;
    
    // Phase 9.5: Smart Routing Audit Trail
    if ('routingDecision' in params) updateData.routingDecision = (params as any).routingDecision;
    if ('reason' in params) updateData.reason = (params as any).reason;
    if ('estimatedCost' in params) updateData.estimatedCost = (params as any).estimatedCost;
    if ('routingHash' in params) updateData.routingHash = (params as any).routingHash;
    
    await runRepo.update({
        where: { id: params.runId },
        data: updateData
    });

    // Record estimated cost synchronously to keep the budget utilization fresh for concurrent/subsequent runs
    if ((params as any).estimatedCost && params.status === 'COMPLETED') {
        const run = await runRepo.findFirst({ where: { id: params.runId }, select: { projectId: true } } as any);
        if (run && run.projectId) {
            const budgets = await costControlService(console as any).listBudgets('workspace', run.projectId);
            if (budgets.length > 0) {
                // Record estimated usage back to budget
                await costControlService(console as any).recordUsage({
                    budgetId: budgets[0].id,
                    tokens: 0, // Router estimates USD directly
                    cost: (params as any).estimatedCost,
                    model: params.finalModelUsed || params.selectedModel || 'unknown'
                });
            }
        }
    }
}
