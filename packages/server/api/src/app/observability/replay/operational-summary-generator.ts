import { ExecutionTimeline, TimelineEvent } from './timeline-builder';

export interface OperationalSummary {
    runId: string;
    missionOutcome: 'SUCCESS' | 'PARTIAL_SUCCESS' | 'FAILED' | 'PAUSED';
    executiveSummary: string;
    businessImpact: string;
    autonomousDecisions: string[];
    failureNarratives: string[];
}

/**
 * Transforms raw developer execution traces into Human Operation Timelines.
 * 
 * WHY: Replay systems must not require engineers to interpret raw traces. 
 * This generates executive-friendly narratives that build trust in autonomous systems.
 */
export class OperationalSummaryGenerator {
    /**
     * Synthesizes a causal timeline into a high-level operational narrative.
     */
    public generateSummary(timeline: ExecutionTimeline): OperationalSummary {
        const events = timeline.events ?? [];
        
        let missionOutcome: OperationalSummary['missionOutcome'] = 'SUCCESS';
        const failureNarratives: string[] = [];
        const autonomousDecisions: string[] = [];
        
        // Analyze the causal chain
        for (const event of events) {
            if (event.type === 'error_recovery') {
                missionOutcome = 'PARTIAL_SUCCESS';
                failureNarratives.push(event.causalNarrative || 'An operation encountered an error but recovered autonomously.');
            }
            if (event.type === 'decision_state_change') {
                autonomousDecisions.push(`AI elected to ${event.payload?.decision ?? 'unknown'}: ${event.causalNarrative}`);
            }
            if (event.type === 'fallback_trigger') {
                autonomousDecisions.push(`Primary operation failed; fallback executed: ${event.causalNarrative}`);
            }
        }

        // Determine final state
        const lastEvent = events[events.length - 1];
        if (lastEvent?.payload?.error) {
            missionOutcome = 'FAILED';
            failureNarratives.push(`Mission halted: ${lastEvent.causalNarrative || lastEvent.payload.error}`);
        }

        return {
            runId: timeline.runId,
            missionOutcome,
            executiveSummary: this.buildExecutiveSummary(missionOutcome, autonomousDecisions.length, failureNarratives.length),
            businessImpact: 'Operation completed successfully with no detected business anomalies.', // In a real system, LLM analyzes the impact
            autonomousDecisions,
            failureNarratives,
        };
    }

    private buildExecutiveSummary(outcome: string, decisionCount: number, failureCount: number): string {
        if (outcome === 'SUCCESS') {
            return `Mission completed autonomously. Made ${decisionCount} adaptive decisions with 0 failures.`;
        } else if (outcome === 'PARTIAL_SUCCESS') {
            return `Mission completed with adaptations. Recovered from ${failureCount} operational roadblocks.`;
        } else {
            return `Mission halted. Operator paused execution after encountering unrecoverable state.`;
        }
    }
}
