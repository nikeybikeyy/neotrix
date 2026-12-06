import { proxyActivities, sleep } from '@temporalio/workflow';
import type * as activities from './agent-activities';

const {
    resolveCapabilitiesActivity,
    buildContextActivity,
    llmCallActivity,
    executeToolActivity,
    updateRunStatusActivity
} = proxyActivities<typeof activities>({
    startToCloseTimeout: '1 minute',
    retry: {
        initialInterval: '2 seconds',
        backoffCoefficient: 2,
        maximumAttempts: 5,
    },
});

const {
    executeToolActivity: executeToolActivityLong
} = proxyActivities<typeof activities>({
    startToCloseTimeout: '5 minutes',
    retry: {
        initialInterval: '2 seconds',
        maximumAttempts: 3, // Less retries for heavy side effects
    },
});

export async function agentExecutionWorkflow(params: {
    runId: string;
    agentId: string;
    projectId: string;
    inputString: string;
    sessionId?: string;
    deterministicModelOverride?: string;
    simulate503?: boolean;
}) {
    const { runId, agentId, projectId, inputString } = params;

    await updateRunStatusActivity({ runId, status: 'RUNNING' });

    try {
        // 1. Resolve capabilities and context
        const { 
            tools, 
            platformId, 
            currentModel: defaultModel,
            routingDecision,
            reason,
            estimatedCost,
            routingHash
        } = await resolveCapabilitiesActivity({ 
            agentId, 
            projectId,
            inputString,
            deterministicModelOverride: params.deterministicModelOverride
        });
        const { contextStr } = await buildContextActivity({ agentId, projectId, sessionId: params.sessionId });

        let currentModel = defaultModel;

        const messages: Array<Record<string, unknown>> = [
            { role: 'system', content: contextStr },
            { role: 'user', content: inputString },
        ];

        let finalResponse = '';
        const allAttemptedModels: string[] = [];
        
        // 2. Direct Mode Loop (max 5 iterations)
        for (let iteration = 0; iteration < 5; iteration++) {
            
            // 2a. Call LLM Activity
            const { message: msg, attemptedModels, finalModelUsed: usedModel } = await llmCallActivity({
                model: currentModel,
                messages,
                tools,
                deterministicModelOverride: params.deterministicModelOverride,
                simulate503: iteration === 0 ? params.simulate503 : undefined,
            });

            if (attemptedModels) allAttemptedModels.push(...attemptedModels);
            if (usedModel) currentModel = usedModel;

            if (!msg) break;

            if (msg.content) {
                finalResponse += msg.content + '\n';
            }

            if (!msg.tool_calls || msg.tool_calls.length === 0) break;

            messages.push(msg);

            // 2b. Execute Tools Idempotently
            for (const toolCall of msg.tool_calls) {
                const toolName = toolCall.function.name;
                const nodeId = `${toolName}::iter${iteration}::${toolCall.id}`;

                let parsedArgs: Record<string, unknown> = {};
                try {
                    parsedArgs = JSON.parse(toolCall.function.arguments);
                } catch (err) {
                    messages.push({
                        role: 'tool',
                        tool_call_id: toolCall.id,
                        content: `System Error: Invalid JSON arguments provided to tool. Expected valid JSON object.`,
                    });
                    continue;
                }

                // If a tool is slow or has side-effects, we use the long-timeout activity proxy
                const result = await executeToolActivityLong({
                    projectId,
                    platformId,
                    toolName,
                    input: parsedArgs,
                    agentId,
                    runId,
                    nodeId,
                });

                const resultStr = typeof result === 'string' ? result : JSON.stringify(result);

                messages.push({
                    role: 'tool',
                    tool_call_id: toolCall.id,
                    content: resultStr,
                });
            }
        }

        // 3. Mark complete
        await updateRunStatusActivity({
            runId,
            status: 'COMPLETED',
            selectedModel: currentModel,
            attemptedModels: Array.from(new Set(allAttemptedModels)),
            finalModelUsed: currentModel,
            ...(routingDecision && { routingDecision }),
            ...(reason && { reason }),
            ...(estimatedCost !== undefined && { estimatedCost }),
            ...(routingHash && { routingHash })
        } as any);

        return finalResponse.trim() || 'Execution completed without text output.';

    } catch (err: any) {
        await updateRunStatusActivity({
            runId,
            status: 'FAILED',
            error: err.message,
        });
        throw err;
    }
}
