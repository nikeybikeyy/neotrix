import React, { useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { ArrowRightLeft, Zap, AlertTriangle, CheckCircle } from 'lucide-react';

/**
 * failover-transition-viewer.tsx
 * Phase 16: Resilient Cognitive Recovery
 *
 * Shows deterministic provider migration and cognition restoration transitions
 * from provider-failover-consistency events.
 */

interface FailoverDisplay {
  failoverId: string;
  fromProvider: string;
  toProvider: string;
  reason: string;
  driftDetected: boolean;
  timestamp: number;
}

function useFailoverData(): FailoverDisplay[] {
  const { events } = useConsoleStream();

  return useMemo(() => {
    return events
      .filter(
        (e) =>
          e.metadata?.failoverEventType === 'PROVIDER_FAILOVER' ||
          e.metadata?.driftEventType === 'PROVIDER_DRIFT_DETECTED'
      )
      .map((e) => ({
        failoverId: (e.metadata?.failoverId as string) ?? e.traceId ?? 'unknown',
        fromProvider: (e.metadata?.fromProvider as string) ?? '?',
        toProvider: (e.metadata?.toProvider as string) ?? '?',
        reason: (e.metadata?.reason as string) ?? 'UNKNOWN',
        driftDetected: !!e.metadata?.driftEventType,
        timestamp: e.timestamp ?? Date.now(),
      }))
      .reverse()
      .slice(0, 20);
  }, [events]);
}

const REASON_LABELS: Record<string, string> = {
  OUTAGE: 'Outage',
  LATENCY_DEGRADATION: 'Latency',
  COST_OPTIMIZATION: 'Cost',
  THERMAL_PRESSURE: 'Thermal',
};

export function FailoverTransitionViewer() {
  const failovers = useFailoverData();

  return (
    <div className="bg-bg-surface border border-border rounded-lg overflow-hidden">
      <div className="p-4 border-b border-border/50 bg-bg-base">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <ArrowRightLeft className="w-3 h-3" />
          Provider Failover Transitions
        </h3>
      </div>

      <div className="divide-y divide-border/40 max-h-64 overflow-y-auto">
        {failovers.length === 0 ? (
          <div className="px-4 py-6 text-center text-text-muted font-mono text-xs">
            No provider failovers recorded.
          </div>
        ) : (
          failovers.map((fo) => (
            <div key={fo.failoverId} className="px-4 py-3 hover:bg-bg-elevated transition-colors">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-[10px] text-blue-300 font-bold">{fo.fromProvider}</span>
                  <ArrowRightLeft className="w-3 h-3 text-text-faint shrink-0" />
                  <span className="font-mono text-[10px] text-green-300 font-bold">{fo.toProvider}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono text-[8px] uppercase tracking-widest bg-bg-elevated text-text-muted px-1.5 py-0.5 rounded border border-border">
                    {REASON_LABELS[fo.reason] ?? fo.reason}
                  </span>
                  {fo.driftDetected ? (
                    <AlertTriangle className="w-3 h-3 text-red-400" />
                  ) : (
                    <CheckCircle className="w-3 h-3 text-green-400" />
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[9px] text-text-faint">
                  {new Date(fo.timestamp).toLocaleTimeString()}
                </span>
                {fo.driftDetected && (
                  <span className="font-mono text-[8px] text-red-400 bg-red-400/10 px-1.5 py-0.5 rounded border border-red-400/20 animate-pulse">
                    DRIFT DETECTED
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
