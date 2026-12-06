export interface TimelineEvent {
    eventId: string;
    timestamp: number;
    type: 'tool_call' | 'tool_result' | 'llm_generation' | 'plan_update' | 'error_recovery' | 'decision_state_change' | 'fallback_trigger';
    payload: Record<string, any>;
    spanId?: string;
    
    // Causality Links
    triggeredBy?: string; // eventId of the trigger
    causedByDependency?: string; // Which integration/operator caused this
    fallbackTriggered?: boolean;
    decisionStateChanged?: boolean;
    causalNarrative?: string; // e.g. "Stripe reconciliation failed due to expired OAuth token, triggering fallback retry policy..."
}

export interface ExecutionTimeline {
    runId: string;
    events: TimelineEvent[];
}

/**
 * Builds a chronological, immutable sequence of events that occurred during an agent run.
 * Used to visualize execution paths in the UI and to perfectly reconstruct past states.
 */
export class TimelineBuilder {
    private events: TimelineEvent[] = [];

    constructor(public readonly runId: string) {}

    public appendEvent(
        type: TimelineEvent['type'], 
        payload: Record<string, any>, 
        causalityInfo?: {
            triggeredBy?: string;
            causedByDependency?: string;
            fallbackTriggered?: boolean;
            decisionStateChanged?: boolean;
            causalNarrative?: string;
        },
        spanId?: string
    ): string {
        const eventId = `evt_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
        this.events.push({
            eventId,
            timestamp: Date.now(),
            type,
            payload,
            spanId,
            ...causalityInfo,
        });
        return eventId;
    }

    public getTimeline(): ExecutionTimeline {
        return {
            runId: this.runId,
            events: [...this.events],
        };
    }
}
