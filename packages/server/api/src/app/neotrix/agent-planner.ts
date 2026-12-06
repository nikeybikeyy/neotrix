// packages/server/api/src/app/neotrix/agent-planner.ts
// Phase C1: Multi-Step Planner with Reflection — Manus-Level Autonomy
//
// ARCHITECTURE:
//   PLAN → REFLECT → EXECUTE → VERIFY → (ITERATE or COMPLETE)
//
// Each step is:
//   1. Deterministic (frozen context at run start)
//   2. Logged to DB via emitEvent
//   3. Idempotent (tool calls go through safeToolExecution)
//   4. Max 3 planning iterations to prevent infinite loops
//   5. Each sub-goal executed independently with its own tool calls
//
// This replaces the single-pass 5-iteration tool loop in agent-worker-execution.ts.

import { FastifyBaseLogger } from 'fastify'
import type { EmitEventFn } from './agent-worker-execution'
import { Type, Static } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'

// ─── Types ──────────────────────────────────────────────────────────────────

const LLMPlanStepSchema = Type.Object({
    id: Type.Optional(Type.String()),
    description: Type.String(),
    toolsNeeded: Type.Optional(Type.Array(Type.String())),
})

const LLMPlanSchema = Type.Object({
    goal: Type.String(),
    steps: Type.Array(LLMPlanStepSchema),
    reasoning: Type.Optional(Type.String()),
    confidence: Type.Optional(Type.Number())
})

type LLMPlanOutput = Static<typeof LLMPlanSchema>

export interface PlanStep {
    id: string
    description: string
    toolsNeeded: string[]
    status: 'pending' | 'executing' | 'completed' | 'failed' | 'skipped'
    result?: string
    durationMs?: number
    error?: string
}

export interface AgentPlan {
    goal: string
    steps: PlanStep[]
    reasoning: string
    confidence: number // 0-1
}

export interface PlannerResult {
    plan: AgentPlan
    finalOutput: string
    iterations: number
    totalToolCalls: number
    allAttemptedModels: string[]
    finalModelUsed: string
}

// ─── Prompt Templates ───────────────────────────────────────────────────────

const PLANNING_PROMPT = `You are a strategic AI planner. Given the user's request and available tools, decompose the task into concrete, executable sub-goals.

RULES:
1. Each step MUST be a single, atomic action
2. Steps MUST be ordered by dependency (prerequisites first)
3. Each step should specify which tools it needs
4. Be specific — no vague steps like "analyze the data"
5. Maximum 8 steps per plan

Respond in JSON format:
{
  "goal": "summary of the overall objective",
  "steps": [
    { "id": "step_1", "description": "...", "toolsNeeded": ["tool_name"] },
    { "id": "step_2", "description": "...", "toolsNeeded": [] }
  ],
  "reasoning": "why this plan achieves the goal",
  "confidence": 0.85
}`

const REFLECTION_PROMPT = `You are a critical reviewer. Review this plan for completeness, safety, and correctness.

PLAN:
{plan}

AVAILABLE TOOLS:
{tools}

Check for:
1. Missing steps that would be needed
2. Steps that reference unavailable tools
3. Logical ordering issues (dependencies)
4. Safety concerns (destructive operations without confirmation)
5. Unnecessary steps that can be removed

If the plan is good, respond: {"approved": true, "feedback": "..."}
If changes needed, respond: {"approved": false, "feedback": "...", "suggestedChanges": ["..."]}`

const VERIFICATION_PROMPT = `You are a verification agent. Review the execution results and determine if the original goal was achieved.

ORIGINAL GOAL: {goal}
PLAN: {plan}
EXECUTION RESULTS: {results}

Respond in JSON:
{
  "goalAchieved": true/false,
  "completeness": 0.0-1.0,
  "summary": "what was accomplished",
  "missingItems": ["anything still needed"],
  "shouldIterate": true/false
}`

// ─── Planner Engine ─────────────────────────────────────────────────────────

export class AgentPlanner {
    private readonly maxIterations = 3
    private readonly maxStepsPerPlan = 8

    constructor(
        private readonly log: FastifyBaseLogger,
        private readonly llmCall: (messages: Array<{ role: string; content: string }>, tools?: unknown[]) => Promise<{
            message: { content?: string; tool_calls?: Array<{ id: string; function: { name: string; arguments: string } }> }
            attemptedModels: string[]
            finalModelUsed: string
        }>,
        private readonly executeToolCall: (toolName: string, args: Record<string, unknown>) => Promise<unknown>,
        private readonly emitEvent: EmitEventFn,
        private readonly runId: string,
        private readonly availableToolNames: string[],
    ) {}

    async execute(
        contextStr: string,
        userInput: string,
    ): Promise<PlannerResult> {
        let currentPlan: AgentPlan | null = null
        let iterations = 0
        let totalToolCalls = 0
        const allAttemptedModels: string[] = []
        let finalModelUsed = ''

        for (let iter = 0; iter < this.maxIterations; iter++) {
            iterations = iter + 1

            // ─── STEP 1: PLAN ──────────────────────────────────────────────
            await this.emitEvent(this.runId, 'planning_step', {
                phase: 'PLAN',
                iteration: iter + 1,
                description: 'Decomposing task into sub-goals',
            })

            const planMessages: Array<{ role: string; content: string }> = [
                { role: 'system', content: contextStr },
                { role: 'system', content: PLANNING_PROMPT },
                { role: 'user', content: userInput },
            ]

            if (currentPlan) {
                planMessages.push({
                    role: 'system',
                    content: `Previous plan was insufficient. Results so far:\n${JSON.stringify(currentPlan.steps.map(s => ({
                        id: s.id,
                        description: s.description,
                        status: s.status,
                        result: s.result?.substring(0, 200),
                    })))}`,
                })
            }

            // Phase 2: Schema Validation & Repair Loop (Max 3 attempts)
            let planResponse;
            let repairAttempts = 0;
            const maxRepairs = 3;

            while (repairAttempts < maxRepairs) {
                planResponse = await this.llmCall(planMessages);
                allAttemptedModels.push(...(planResponse.attemptedModels || []));
                finalModelUsed = planResponse.finalModelUsed || finalModelUsed;

                const parseResult = this.parseAndValidatePlan(planResponse.message.content || '');
                if (parseResult.success) {
                    currentPlan = parseResult.plan;
                    break; // Valid schema!
                }

                repairAttempts++;
                this.log.warn({ repairAttempts, errors: parseResult.error }, '[Planner] Triggering Schema Repair Loop');
                planMessages.push({ role: 'assistant', content: planResponse.message.content || '' });
                planMessages.push({ role: 'user', content: `CRITICAL ERROR: Your previous response failed strict JSON schema validation.\n\nValidation Errors:\n${parseResult.error}\n\nPlease repair the JSON structure and output ONLY valid JSON matching the requested schema.` });
            }

            if (!currentPlan) {
                this.log.warn('[Planner] Plan schema unrepairable after 3 attempts — falling back to direct execution');
                return this.directExecution(contextStr, userInput);
            }

            // Limit steps
            currentPlan.steps = currentPlan.steps.slice(0, this.maxStepsPerPlan)

            await this.emitEvent(this.runId, 'plan_created', {
                plan: {
                    goal: currentPlan.goal,
                    stepCount: currentPlan.steps.length,
                    confidence: currentPlan.confidence,
                },
            })

            // ─── STEP 2: REFLECT ───────────────────────────────────────────
            await this.emitEvent(this.runId, 'planning_step', {
                phase: 'REFLECT',
                iteration: iter + 1,
                description: 'Reviewing plan for completeness and safety',
            })

            const reflectPrompt = REFLECTION_PROMPT
                .replace('{plan}', JSON.stringify(currentPlan))
                .replace('{tools}', this.availableToolNames.join(', '))

            const reflectResponse = await this.llmCall([
                { role: 'system', content: reflectPrompt },
            ])
            allAttemptedModels.push(...(reflectResponse.attemptedModels || []))

            const reflection = this.parseJSON(reflectResponse.message.content || '')
            if (reflection && !reflection.approved) {
                await this.emitEvent(this.runId, 'plan_revised', {
                    feedback: reflection.feedback,
                    changes: reflection.suggestedChanges,
                })
                // Let the next iteration incorporate feedback
                continue
            }

            await this.emitEvent(this.runId, 'plan_approved', { feedback: reflection?.feedback || 'Plan approved' })

            // ─── STEP 3: EXECUTE ───────────────────────────────────────────
            await this.emitEvent(this.runId, 'planning_step', {
                phase: 'EXECUTE',
                iteration: iter + 1,
                description: `Executing ${currentPlan.steps.length} sub-goals`,
            })

            for (const step of currentPlan.steps) {
                if (step.status === 'completed' || step.status === 'skipped') continue

                const stepStart = Date.now()
                step.status = 'executing'

                await this.emitEvent(this.runId, 'step_executing', {
                    stepId: step.id,
                    description: step.description,
                    toolsNeeded: step.toolsNeeded,
                })

                try {
                    // Use LLM to determine exact tool call for this step
                    const execMessages: Array<{ role: string; content: string }> = [
                        { role: 'system', content: contextStr },
                        {
                            role: 'user',
                            content: `Execute this specific sub-goal: ${step.description}\n\nOriginal request: ${userInput}\n\nUse the available tools to complete this step. If no tool is needed, provide a text response.`,
                        },
                    ]

                    // Single-step tool execution (1 LLM call + tool calls for this step)
                    const stepResponse = await this.llmCall(execMessages)
                    allAttemptedModels.push(...(stepResponse.attemptedModels || []))

                    if (stepResponse.message.tool_calls && stepResponse.message.tool_calls.length > 0) {
                        const toolResults: string[] = []
                        for (const tc of stepResponse.message.tool_calls) {
                            totalToolCalls++
                            const toolName = tc.function.name
                            let args: Record<string, unknown> = {}
                            try {
                                args = JSON.parse(tc.function.arguments)
                            } catch {
                                this.log.warn({ toolName }, '[Planner] Invalid JSON in tool args')
                            }

                            await this.emitEvent(this.runId, 'tool_call', { tool: toolName, args, stepId: step.id })

                            const result = await this.executeToolCall(toolName, args)
                            const resultStr = typeof result === 'string' ? result : JSON.stringify(result)
                            toolResults.push(resultStr)

                            await this.emitEvent(this.runId, 'tool_result', { tool: toolName, result: resultStr.substring(0, 500) })
                        }
                        step.result = toolResults.join('\n')
                    } else {
                        step.result = stepResponse.message.content || 'Completed without tool calls'
                    }

                    step.status = 'completed'
                    step.durationMs = Date.now() - stepStart

                    await this.emitEvent(this.runId, 'step_completed', {
                        stepId: step.id,
                        durationMs: step.durationMs,
                        resultPreview: step.result?.substring(0, 200),
                    })
                } catch (err: unknown) {
                    step.status = 'failed'
                    step.error = err instanceof Error ? err.message : String(err)
                    step.durationMs = Date.now() - stepStart

                    await this.emitEvent(this.runId, 'step_failed', {
                        stepId: step.id,
                        error: step.error,
                        durationMs: step.durationMs,
                    })

                    this.log.error({ stepId: step.id, err: step.error }, '[Planner] Step execution failed')
                    // Continue with remaining steps — don't abort entire plan
                }
            }

            // ─── STEP 4: VERIFY ────────────────────────────────────────────
            await this.emitEvent(this.runId, 'planning_step', {
                phase: 'VERIFY',
                iteration: iter + 1,
                description: 'Verifying goal completion',
            })

            const verifyPrompt = VERIFICATION_PROMPT
                .replace('{goal}', currentPlan.goal)
                .replace('{plan}', JSON.stringify(currentPlan.steps.map(s => ({ id: s.id, description: s.description, status: s.status }))))
                .replace('{results}', JSON.stringify(currentPlan.steps.map(s => ({ id: s.id, status: s.status, result: s.result?.substring(0, 300) }))))

            const verifyResponse = await this.llmCall([
                { role: 'system', content: verifyPrompt },
            ])
            allAttemptedModels.push(...(verifyResponse.attemptedModels || []))

            const verification = this.parseJSON(verifyResponse.message.content || '')

            if (verification?.goalAchieved || !verification?.shouldIterate) {
                await this.emitEvent(this.runId, 'goal_achieved', {
                    completeness: verification?.completeness || 1.0,
                    summary: verification?.summary || 'Goal achieved',
                })
                break
            }

            await this.emitEvent(this.runId, 'goal_incomplete', {
                completeness: verification?.completeness || 0,
                missingItems: verification?.missingItems || [],
            })
            // Loop continues → next iteration will re-plan with results context
        }

        // ─── Compile final output ──────────────────────────────────────────
        const finalOutput = this.compileFinalOutput(currentPlan!)

        return {
            plan: currentPlan!,
            finalOutput,
            iterations,
            totalToolCalls,
            allAttemptedModels: Array.from(new Set(allAttemptedModels)),
            finalModelUsed,
        }
    }

    // ─── Fallback: Direct single-pass execution (if planning fails) ─────────
    private async directExecution(
        contextStr: string,
        userInput: string,
    ): Promise<PlannerResult> {
        const response = await this.llmCall([
            { role: 'system', content: contextStr },
            { role: 'user', content: userInput },
        ])

        return {
            plan: {
                goal: userInput,
                steps: [],
                reasoning: 'Direct execution (planning fallback)',
                confidence: 0.5,
            },
            finalOutput: response.message.content || 'Execution completed.',
            iterations: 1,
            totalToolCalls: 0,
            allAttemptedModels: response.attemptedModels || [],
            finalModelUsed: response.finalModelUsed || '',
        }
    }

    // ─── Helpers ────────────────────────────────────────────────────────────
    private parseAndValidatePlan(content: string): { success: true; plan: AgentPlan } | { success: false; error: string } {
        try {
            // Remove markdown code blocks if the LLM leaked them
            const cleaned = content.replace(/```(?:json)?\s*([\s\S]*?)```/, '$1').trim();
            const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
            if (!jsonMatch) return { success: false, error: 'No JSON object found in response' };
            
            const parsed = JSON.parse(jsonMatch[0]);
            
            if (!Value.Check(LLMPlanSchema, parsed)) {
                const errors = [...Value.Errors(LLMPlanSchema, parsed)];
                const errorStr = errors.map(e => `- Path '${e.path}': ${e.message}`).join('\n');
                return { success: false, error: errorStr };
            }

            const validated = parsed as LLMPlanOutput;

            const plan: AgentPlan = {
                goal: validated.goal,
                steps: validated.steps.map((s, i) => ({
                    id: s.id || `step_${i + 1}`,
                    description: s.description,
                    toolsNeeded: s.toolsNeeded || [],
                    status: 'pending' as const
                })),
                reasoning: validated.reasoning || '',
                confidence: typeof validated.confidence === 'number' ? validated.confidence : 0.7,
            }

            return { success: true, plan };
        } catch (error) {
            this.log.warn({ error: error instanceof Error ? error.message : String(error) }, '[Planner] Strict Schema Validation Failed');
            return { success: false, error: error instanceof Error ? error.message : 'Invalid JSON format' };
        }
    }

    private parseJSON(content: string): Record<string, unknown> | null {
        try {
            const cleaned = content.replace(/```(?:json)?\s*([\s\S]*?)```/, '$1').trim();
            const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
            if (!jsonMatch) return null;
            return JSON.parse(jsonMatch[0]);
        } catch {
            return null;
        }
    }

    private compileFinalOutput(plan: AgentPlan): string {
        const completedSteps = plan.steps.filter(s => s.status === 'completed')
        const failedSteps = plan.steps.filter(s => s.status === 'failed')

        const parts: string[] = []

        if (completedSteps.length > 0) {
            parts.push(`**Completed ${completedSteps.length}/${plan.steps.length} steps:**`)
            for (const step of completedSteps) {
                parts.push(`- ✅ ${step.description}`)
                if (step.result) {
                    parts.push(`  ${step.result.substring(0, 300)}`)
                }
            }
        }

        if (failedSteps.length > 0) {
            parts.push(`\n**Failed steps:**`)
            for (const step of failedSteps) {
                parts.push(`- ❌ ${step.description}: ${step.error}`)
            }
        }

        return parts.join('\n') || 'Execution completed.'
    }
}
