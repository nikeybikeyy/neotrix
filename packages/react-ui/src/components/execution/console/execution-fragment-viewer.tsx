import React, { useState, useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { GitBranch, AlertOctagon, CheckCircle, Clock, Trash2 } from 'lucide-react';

/**
 * execution-fragment-viewer.tsx
 * Phase 15: Distributed Cognitive Consistency
 *
 * Exposes the distributed-trace-reconciler state:
 *   - orphan traces (fragments awaiting reconciliation)
 *   - recovered traces
 *   - unresolved partitions
 *   - reconciliation latency
 */

type FragmentStatus = 'ORPHANED' | 'RECONCILING' | 'RECOVERED' | 'DEAD_LETTERED';

interface TraceRow {
  traceId: string;
  status: FragmentStatus;
  fragmentCount: number;
  source: string;
  latencyMs?: number;
  detectedAt: number;
}

function useFragmentData(): TraceRow[] {
  const { events } = useConsoleStream();

  return useMemo(() => {
    const traceMap = new Map<string, TraceRow>();

    events.forEach((evt) => {
      if (!evt.traceId) return;

      if (evt.type === 'TRACE_FRAGMENT_DETECTED') {
        traceMap.set(evt.traceId, {
          traceId: evt.traceId,
          status: 'ORPHANED',
          fragmentCount: evt.fragmentCount ?? 1,
          source: evt.source ?? 'UNKNOWN',
          detectedAt: evt.timestamp ?? Date.now(),
        });
      } else if (evt.type === 'TRACE_RECONCILED') {
        const existing = traceMap.get(evt.traceId);
        traceMap.set(evt.traceId, {
          ...(existing ?? {
            traceId: evt.traceId,
            status: 'RECOVERED',
            fragmentCount: evt.fragmentCount ?? 1,
            source: 'QUEUE',
            detectedAt: evt.timestamp ?? Date.now(),
          }),
          status: 'RECOVERED',
          latencyMs: evt.reconciliationLatencyMs,
        });
      } else if (evt.type === 'TRACE_DEAD_LETTERED') {
        const existing = traceMap.get(evt.traceId);
        traceMap.set(evt.traceId, {
          ...(existing ?? {
            traceId: evt.traceId,
            status: 'DEAD_LETTERED',
            fragmentCount: 1,
            source: 'UNKNOWN',
            detectedAt: evt.timestamp ?? Date.now(),
          }),
          status: 'DEAD_LETTERED',
        });
      }
    });

    return Array.from(traceMap.values()).sort((a, b) => b.detectedAt - a.detectedAt);
  }, [events]);
}

const STATUS_CFG: Record<
  FragmentStatus,
  { label: string; color: string; dot: string; Icon: React.ElementType }
> = {
  ORPHANED: { label: 'Orphaned', color: 'text-amber-400', dot: 'bg-amber-400 animate-pulse', Icon: AlertOctagon },
  RECONCILING: { label: 'Reconciling', color: 'text-blue-400', dot: 'bg-blue-400 animate-pulse', Icon: Clock },
  RECOVERED: { label: 'Recovered', color: 'text-green-400', dot: 'bg-green-400', Icon: CheckCircle },
  DEAD_LETTERED: { label: 'Dead Letter', color: 'text-red-400', dot: 'bg-red-400', Icon: Trash2 },
};

export function ExecutionFragmentViewer() {
  const fragments = useFragmentData();
  const [filter, setFilter] = useState<FragmentStatus | 'ALL'>('ALL');

  const filtered = filter === 'ALL' ? fragments : fragments.filter((f) => f.status === filter);

  const counts = {
    ORPHANED: fragments.filter((f) => f.status === 'ORPHANED').length,
    RECOVERED: fragments.filter((f) => f.status === 'RECOVERED').length,
    DEAD_LETTERED: fragments.filter((f) => f.status === 'DEAD_LETTERED').length,
  };

  return (
    <div className="flex flex-col h-full bg-bg-surface border border-border rounded-lg overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border/50 bg-bg-base">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2 mb-3">
          <GitBranch className="w-3 h-3" />
          Execution Fragment Viewer
        </h2>

        {/* Summary pills */}
        <div className="flex gap-2 flex-wrap">
          {(['ALL', 'ORPHANED', 'RECOVERED', 'DEAD_LETTERED'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`font-mono text-[9px] uppercase tracking-widest px-2 py-1 rounded border transition-colors ${
                filter === f
                  ? 'bg-blue-400/20 border-blue-400/40 text-blue-300'
                  : 'bg-bg-elevated border-border text-text-faint hover:border-border/80'
              }`}
            >
              {f === 'ALL' ? `All (${fragments.length})` : `${f} (${counts[f as keyof typeof counts] ?? 0})`}
            </button>
          ))}
        </div>
      </div>

      {/* Fragment list */}
      <div className="flex-1 overflow-y-auto divide-y divide-border/40">
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center h-full text-text-muted text-xs font-mono">
            {fragments.length === 0 ? 'No trace fragments detected.' : 'No fragments match filter.'}
          </div>
        ) : (
          filtered.map((row) => {
            const cfg = STATUS_CFG[row.status];
            const { Icon } = cfg;
            return (
              <div key={row.traceId} className="flex items-start justify-between px-4 py-3 hover:bg-bg-elevated transition-colors group">
                <div className="flex items-start gap-3 min-w-0">
                  <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${cfg.dot}`} />
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] text-text-primary truncate">
                      {row.traceId.substring(0, 20)}...
                    </div>
                    <div className="text-[9px] text-text-faint mt-0.5">
                      {row.fragmentCount} fragment{row.fragmentCount !== 1 ? 's' : ''} · src: {row.source}
                      {row.latencyMs !== undefined && ` · reconciled in ${row.latencyMs}ms`}
                    </div>
                  </div>
                </div>
                <div className={`flex items-center gap-1 shrink-0 ml-2 ${cfg.color}`}>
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
