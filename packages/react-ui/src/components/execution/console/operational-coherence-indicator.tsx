import React from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { Wifi, WifiOff, AlertTriangle, RotateCcw, CheckCircle, Loader } from 'lucide-react';

/**
 * operational-coherence-indicator.tsx
 * Phase 15: Distributed Cognitive Consistency
 *
 * The highest-priority UI state indicator on the console.
 * Coherence failure invalidates every other metric.
 *
 * States:
 *   SYNCHRONIZED   — All 4 state planes agree.
 *   DEGRADED       — Minor drift detected; predictive surfacing frozen.
 *   REPLAY_RECOVERING — Active replay chain reconciliation in progress.
 *   THERMALLY_THROTTLED — Partition thermal budget critically low.
 *   INCOHERENT     — Critical divergence; autonomy degraded.
 */

type CoherenceStatus =
  | 'SYNCHRONIZED'
  | 'DEGRADED'
  | 'REPLAY_RECOVERING'
  | 'THERMALLY_THROTTLED'
  | 'INCOHERENT';

function useCoherenceStatus(): CoherenceStatus {
  const { thermalState, events } = useConsoleStream();

  // Derive coherence from stream events and thermal state
  const latestDrift = events
    .filter((e) => e.type === 'CONSISTENCY_DRIFT')
    .slice(-1)[0];

  const isRecovering = events.some(
    (e) => e.type === 'TRACE_FRAGMENT_DETECTED' && Date.now() - e.timestamp < 30_000
  );

  if (latestDrift?.severity === 'CRITICAL') return 'INCOHERENT';
  if (thermalState === 'CRITICAL' || thermalState === 'HOT') return 'THERMALLY_THROTTLED';
  if (isRecovering) return 'REPLAY_RECOVERING';
  if (latestDrift?.severity === 'HIGH' || latestDrift?.severity === 'MEDIUM') return 'DEGRADED';
  return 'SYNCHRONIZED';
}

const STATUS_CONFIG: Record<
  CoherenceStatus,
  { label: string; color: string; bg: string; border: string; Icon: React.ElementType; pulse: boolean }
> = {
  SYNCHRONIZED: {
    label: 'SYNCHRONIZED',
    color: 'text-green-400',
    bg: 'bg-green-400/10',
    border: 'border-green-400/30',
    Icon: CheckCircle,
    pulse: false,
  },
  DEGRADED: {
    label: 'DEGRADED',
    color: 'text-amber-400',
    bg: 'bg-amber-400/10',
    border: 'border-amber-400/30',
    Icon: AlertTriangle,
    pulse: true,
  },
  REPLAY_RECOVERING: {
    label: 'REPLAY_RECOVERING',
    color: 'text-blue-400',
    bg: 'bg-blue-400/10',
    border: 'border-blue-400/30',
    Icon: RotateCcw,
    pulse: true,
  },
  THERMALLY_THROTTLED: {
    label: 'THERMALLY_THROTTLED',
    color: 'text-orange-400',
    bg: 'bg-orange-400/10',
    border: 'border-orange-400/30',
    Icon: AlertTriangle,
    pulse: true,
  },
  INCOHERENT: {
    label: 'INCOHERENT',
    color: 'text-red-400',
    bg: 'bg-red-400/10',
    border: 'border-red-400/40',
    Icon: WifiOff,
    pulse: true,
  },
};

export function OperationalCoherenceIndicator() {
  const status = useCoherenceStatus();
  const { connected } = useConsoleStream();
  const cfg = STATUS_CONFIG[status];
  const { Icon } = cfg;

  return (
    <div
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${cfg.bg} ${cfg.border} transition-all duration-500`}
    >
      <div className="relative flex items-center">
        <Icon
          className={`w-3.5 h-3.5 ${cfg.color} ${cfg.pulse ? 'animate-pulse' : ''}`}
        />
      </div>

      <div className="flex flex-col leading-none">
        <span
          className={`font-mono text-[9px] font-bold tracking-widest uppercase ${cfg.color}`}
        >
          {cfg.label}
        </span>
        {!connected && (
          <span className="font-mono text-[8px] text-red-400 tracking-wider mt-0.5">
            STREAM OFFLINE
          </span>
        )}
      </div>
    </div>
  );
}
