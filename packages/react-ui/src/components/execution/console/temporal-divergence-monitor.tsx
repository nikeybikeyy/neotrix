import React, { useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { GitFork, CheckCircle, AlertTriangle, XOctagon } from 'lucide-react';

/**
 * temporal-divergence-monitor.tsx
 * Phase 16: Resilient Cognitive Recovery
 *
 * Surfaces conflicting timeline recoveries and reconciliation status
 * from the temporal-reconciliation-engine.
 */

interface ForkDisplay {
  forkId: string;
  workspaceId: string;
  resolution: string;
  timelineA: string;
  timelineB: string;
  detectedAt: number;
}

function useForkData(): ForkDisplay[] {
  const { events } = useConsoleStream();

  return useMemo(() => {
    return events
      .filter((e) => e.metadata?.temporalEventType)
      .map((e) => ({
        forkId: (e.metadata?.forkId as string) ?? e.traceId ?? 'unknown',
        workspaceId: e.workspaceId ?? 'unknown',
        resolution: (e.metadata?.resolution as string) ?? 'PENDING',
        timelineA: 'Timeline A',
        timelineB: 'Timeline B',
        detectedAt: e.timestamp ?? Date.now(),
      }))
      .reverse()
      .slice(0, 20);
  }, [events]);
}

const RESOLUTION_CFG: Record<string, { color: string; Icon: React.ElementType; label: string }> = {
  PENDING:          { color: 'text-amber-400', Icon: AlertTriangle, label: 'Pending' },
  A_AUTHORITATIVE:  { color: 'text-green-400', Icon: CheckCircle, label: 'A Authoritative' },
  B_AUTHORITATIVE:  { color: 'text-green-400', Icon: CheckCircle, label: 'B Authoritative' },
  MERGED:           { color: 'text-blue-400',  Icon: CheckCircle, label: 'Merged' },
  IRRECONCILABLE:   { color: 'text-red-400',   Icon: XOctagon, label: 'Irreconcilable' },
};

export function TemporalDivergenceMonitor() {
  const forks = useForkData();

  return (
    <div className="bg-bg-surface border border-border rounded-lg overflow-hidden">
      <div className="p-4 border-b border-border/50 bg-bg-base">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <GitFork className="w-3 h-3" />
          Temporal Divergence Monitor
        </h3>
      </div>

      <div className="divide-y divide-border/40 max-h-64 overflow-y-auto">
        {forks.length === 0 ? (
          <div className="px-4 py-6 text-center text-text-muted font-mono text-xs">
            No timeline forks detected.
          </div>
        ) : (
          forks.map((fork) => {
            const cfg = RESOLUTION_CFG[fork.resolution] ?? RESOLUTION_CFG.PENDING;
            const { Icon } = cfg;
            return (
              <div key={fork.forkId} className="px-4 py-3 flex items-center justify-between gap-2 hover:bg-bg-elevated transition-colors">
                <div className="min-w-0">
                  <div className="font-mono text-[10px] text-text-primary truncate">
                    {fork.forkId.substring(0, 24)}...
                  </div>
                  <div className="text-[9px] text-text-faint mt-0.5">
                    {new Date(fork.detectedAt).toLocaleTimeString()}
                  </div>
                </div>
                <div className={`flex items-center gap-1 shrink-0 ${cfg.color}`}>
                  <Icon className="w-3 h-3" />
                  <span className="font-mono text-[9px] font-bold uppercase">{cfg.label}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
