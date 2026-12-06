import React, { useState } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { Activity, AlertCircle, RotateCcw, Zap, Server } from 'lucide-react';

/**
 * synchronization-state-overlay.tsx
 * Phase 15: Distributed Cognitive Consistency
 *
 * Exposes live stream health and synchronization state:
 *   - lastSequenceIdReceived
 *   - replayRecoveryActive
 *   - eventGapDetected
 *   - reconciliationInProgress
 *   - thermalDegradationState
 */

interface SyncStat {
  label: string;
  value: string | number;
  status: 'ok' | 'warn' | 'error' | 'info';
  Icon: React.ElementType;
}

function useSyncStats() {
  const { connected, events, thermalState } = useConsoleStream();

  const lastSeqEvent = [...events]
    .reverse()
    .find((e) => e.sequenceId);

  const lastSequenceIdReceived = lastSeqEvent?.sequenceId ?? 'None';

  const replayRecoveryActive = events.some(
    (e) => e.type === 'TRACE_FRAGMENT_DETECTED' && Date.now() - (e.timestamp || 0) < 30_000
  );

  const reconciliationInProgress = events.some(
    (e) => e.type === 'TRACE_RECONCILED' && Date.now() - (e.timestamp || 0) < 15_000
  );

  const consistencyDrift = events
    .filter((e) => e.type === 'CONSISTENCY_DRIFT')
    .slice(-1)[0];

  const eventGapDetected = !!consistencyDrift;

  const stats: SyncStat[] = [
    {
      label: 'Stream',
      value: connected ? 'LIVE' : 'OFFLINE',
      status: connected ? 'ok' : 'error',
      Icon: Activity,
    },
    {
      label: 'Last Sequence',
      value: lastSequenceIdReceived,
      status: 'info',
      Icon: Zap,
    },
    {
      label: 'Replay Recovery',
      value: replayRecoveryActive ? 'ACTIVE' : 'IDLE',
      status: replayRecoveryActive ? 'warn' : 'ok',
      Icon: RotateCcw,
    },
    {
      label: 'Event Gap',
      value: eventGapDetected ? `DETECTED (${consistencyDrift?.severity ?? '?'})` : 'NONE',
      status: eventGapDetected ? (consistencyDrift?.severity === 'CRITICAL' ? 'error' : 'warn') : 'ok',
      Icon: AlertCircle,
    },
    {
      label: 'Reconciliation',
      value: reconciliationInProgress ? 'IN_PROGRESS' : 'IDLE',
      status: reconciliationInProgress ? 'warn' : 'ok',
      Icon: RotateCcw,
    },
    {
      label: 'Thermal',
      value: thermalState,
      status: thermalState === 'NOMINAL' ? 'ok' : thermalState === 'WARM' ? 'warn' : 'error',
      Icon: Server,
    },
  ];

  return stats;
}

const STATUS_COLOR: Record<SyncStat['status'], string> = {
  ok: 'text-green-400',
  warn: 'text-amber-400',
  error: 'text-red-400',
  info: 'text-blue-300',
};

const STATUS_DOT: Record<SyncStat['status'], string> = {
  ok: 'bg-green-400',
  warn: 'bg-amber-400 animate-pulse',
  error: 'bg-red-400 animate-pulse',
  info: 'bg-blue-400',
};

export function SynchronizationStateOverlay() {
  const [expanded, setExpanded] = useState(false);
  const stats = useSyncStats();

  const hasWarnings = stats.some((s) => s.status === 'warn' || s.status === 'error');
  const overallStatus = stats.some((s) => s.status === 'error')
    ? 'error'
    : stats.some((s) => s.status === 'warn')
    ? 'warn'
    : 'ok';

  return (
    <div className="bg-bg-surface border border-border rounded-lg overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between p-3 text-left hover:bg-bg-elevated transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[overallStatus]}`} />
          <span className="text-[10px] font-black uppercase tracking-widest text-text-faint">
            Sync State
          </span>
          {hasWarnings && (
            <span className="text-[9px] font-mono text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded">
              ALERT
            </span>
          )}
        </div>
        <Activity className={`w-3 h-3 transition-transform ${expanded ? 'rotate-180' : ''} text-text-faint`} />
      </button>

      {/* Expanded stats */}
      {expanded && (
        <div className="px-3 pb-3 space-y-2 border-t border-border/50 pt-2">
          {stats.map((stat) => {
            const { Icon } = stat;
            return (
              <div key={stat.label} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Icon className="w-3 h-3 text-text-faint" />
                  <span className="text-[10px] text-text-muted font-medium">{stat.label}</span>
                </div>
                <span className={`font-mono text-[10px] font-bold ${STATUS_COLOR[stat.status]} truncate max-w-[140px]`}>
                  {stat.value}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
