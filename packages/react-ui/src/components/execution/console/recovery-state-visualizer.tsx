import React, { useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { RotateCcw, CheckCircle, AlertTriangle, XCircle, Loader, Shield, Thermometer, BrainCircuit } from 'lucide-react';

/**
 * recovery-state-visualizer.tsx
 * Phase 16: Resilient Cognitive Recovery
 *
 * Displays replay restoration, partition healing, and failover progress
 * from the live event stream.
 */

interface RecoveryPhaseEntry {
  phase: string;
  status: 'active' | 'passed' | 'failed' | 'pending';
  timestamp: number;
}

const PHASE_ICONS: Record<string, React.ElementType> = {
  GOVERNANCE_RESTORE: Shield,
  REPLAY_VERIFY: RotateCcw,
  CONSISTENCY_CHECK: CheckCircle,
  THERMAL_RESTORE: Thermometer,
  PREDICTION_REENABLE: BrainCircuit,
  AUTONOMOUS_RESUME: CheckCircle,
};

const PHASE_LABELS: Record<string, string> = {
  GOVERNANCE_RESTORE: 'Governance Restore',
  REPLAY_VERIFY: 'Replay Verify',
  CONSISTENCY_CHECK: 'Consistency Check',
  THERMAL_RESTORE: 'Thermal Restore',
  PREDICTION_REENABLE: 'Prediction Re-enable',
  AUTONOMOUS_RESUME: 'Autonomous Resume',
};

function useRecoveryState() {
  const { events } = useConsoleStream();

  return useMemo(() => {
    // Find recovery events
    const recoveryEvents = events.filter(
      (e) => e.metadata?.recoveryEventType
    );

    if (recoveryEvents.length === 0) {
      return { active: false, phases: [] as RecoveryPhaseEntry[], sessionId: null, result: null };
    }

    const latest = recoveryEvents[recoveryEvents.length - 1];
    const sessionId = latest.metadata?.sessionId as string | null;
    const isComplete = latest.metadata?.recoveryEventType === 'RECOVERY_COMPLETE';
    const isFailed = latest.metadata?.recoveryEventType === 'RECOVERY_FAILED';

    // Build phase list from all recovery events for this session
    const sessionEvents = sessionId
      ? recoveryEvents.filter((e) => e.metadata?.sessionId === sessionId)
      : recoveryEvents;

    const phases: RecoveryPhaseEntry[] = [];
    const phaseOrder = [
      'GOVERNANCE_RESTORE', 'REPLAY_VERIFY', 'CONSISTENCY_CHECK',
      'THERMAL_RESTORE', 'PREDICTION_REENABLE', 'AUTONOMOUS_RESUME',
    ];

    const seenPhases = new Set(
      sessionEvents.map((e) => {
        const et = (e.metadata?.recoveryEventType as string) ?? '';
        return et.replace('PHASE_', '');
      })
    );

    const currentPhase = latest.metadata?.currentPhase as string;

    for (const phase of phaseOrder) {
      let status: RecoveryPhaseEntry['status'] = 'pending';
      if (seenPhases.has(phase)) {
        if (phase === currentPhase && !isComplete && !isFailed) {
          status = 'active';
        } else if (isFailed && phase === currentPhase) {
          status = 'failed';
        } else {
          status = 'passed';
        }
      }
      phases.push({ phase, status, timestamp: latest.timestamp ?? Date.now() });
    }

    return {
      active: !isComplete && !isFailed,
      phases,
      sessionId,
      result: isComplete ? 'COMPLETE' : isFailed ? 'FAILED' : 'IN_PROGRESS',
    };
  }, [events]);
}

const STATUS_STYLE = {
  active: { dot: 'bg-blue-400 animate-pulse', text: 'text-blue-300', icon: 'text-blue-400' },
  passed: { dot: 'bg-green-400', text: 'text-green-300', icon: 'text-green-400' },
  failed: { dot: 'bg-red-400 animate-pulse', text: 'text-red-300', icon: 'text-red-400' },
  pending: { dot: 'bg-border', text: 'text-text-faint', icon: 'text-text-faint' },
};

export function RecoveryStateVisualizer() {
  const { active, phases, result } = useRecoveryState();

  if (phases.length === 0) {
    return (
      <div className="bg-bg-surface border border-border rounded-lg p-4">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2 mb-2">
          <RotateCcw className="w-3 h-3" />
          Recovery State
        </h3>
        <div className="text-xs text-text-muted font-mono text-center py-4">
          No active recovery sessions.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-bg-surface border border-border rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <RotateCcw className={`w-3 h-3 ${active ? 'animate-spin' : ''}`} />
          Recovery State
        </h3>
        {result && (
          <span className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded border ${
            result === 'COMPLETE' ? 'bg-green-400/10 text-green-400 border-green-400/30' :
            result === 'FAILED' ? 'bg-red-400/10 text-red-400 border-red-400/30' :
            'bg-blue-400/10 text-blue-400 border-blue-400/30 animate-pulse'
          }`}>
            {result}
          </span>
        )}
      </div>

      {/* Phase pipeline */}
      <div className="space-y-2">
        {phases.map((entry) => {
          const style = STATUS_STYLE[entry.status];
          const Icon = PHASE_ICONS[entry.phase] ?? RotateCcw;
          const label = PHASE_LABELS[entry.phase] ?? entry.phase;

          return (
            <div key={entry.phase} className="flex items-center gap-3">
              <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} />
              <Icon className={`w-3.5 h-3.5 shrink-0 ${style.icon}`} />
              <span className={`text-[10px] font-medium flex-1 ${style.text}`}>
                {label}
              </span>
              {entry.status === 'active' && (
                <Loader className="w-3 h-3 text-blue-400 animate-spin" />
              )}
              {entry.status === 'passed' && (
                <CheckCircle className="w-3 h-3 text-green-400" />
              )}
              {entry.status === 'failed' && (
                <XCircle className="w-3 h-3 text-red-400" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
