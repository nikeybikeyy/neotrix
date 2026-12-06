import React, { useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { Gauge, TrendingUp, TrendingDown, Minus } from 'lucide-react';

/**
 * cognition-stability-meter.tsx
 * Phase 16: Resilient Cognitive Recovery
 *
 * Visualizes the substrate-wide coherence confidence from cognition-stability-index.
 * Score range: 0.0 (total incoherence) to 1.0 (full coherence).
 *
 * Tiers:
 *   NOMINAL (0.8–1.0) — Full coherence, autonomous operations enabled.
 *   DEGRADED (0.6–0.8) — Minor drift, monitoring recommended.
 *   UNSTABLE (0.4–0.6) — Significant drift, autonomous operations paused.
 *   RECOVERY_ONLY (0.2–0.4) — Critical drift, recovery mode only.
 *   CRITICAL (0.0–0.2) — Total incoherence, platform emergency.
 */

type StabilityTier = 'NOMINAL' | 'DEGRADED' | 'UNSTABLE' | 'RECOVERY_ONLY' | 'CRITICAL';

const TIER_CONFIG: Record<StabilityTier, {
  color: string; arcColor: string; bgGlow: string; label: string;
}> = {
  NOMINAL:       { color: 'text-green-400',  arcColor: '#4ade80', bgGlow: 'rgba(74,222,128,0.08)', label: 'NOMINAL' },
  DEGRADED:      { color: 'text-amber-400',  arcColor: '#fbbf24', bgGlow: 'rgba(251,191,36,0.08)', label: 'DEGRADED' },
  UNSTABLE:      { color: 'text-orange-400', arcColor: '#fb923c', bgGlow: 'rgba(251,146,60,0.08)', label: 'UNSTABLE' },
  RECOVERY_ONLY: { color: 'text-red-400',    arcColor: '#f87171', bgGlow: 'rgba(248,113,113,0.08)', label: 'RECOVERY ONLY' },
  CRITICAL:      { color: 'text-red-500',    arcColor: '#ef4444', bgGlow: 'rgba(239,68,68,0.12)', label: 'CRITICAL' },
};

function useStabilityData() {
  const { events } = useConsoleStream();

  return useMemo(() => {
    // Find the latest stability transition event
    const stabilityEvents = events.filter(
      (e) => e.metadata?.stabilityEventType === 'STABILITY_TRANSITION'
    );

    const latest = stabilityEvents[stabilityEvents.length - 1];
    if (latest?.metadata) {
      return {
        score: (latest.metadata.overallScore as number) ?? 1.0,
        tier: (latest.metadata.tier as StabilityTier) ?? 'NOMINAL',
        components: latest.metadata.components as Record<string, number> | undefined,
        autonomousPaused: (latest.metadata.autonomousOperationsPaused as boolean) ?? false,
        recoveryOnly: (latest.metadata.recoveryOnlyMode as boolean) ?? false,
      };
    }

    return { score: 1.0, tier: 'NOMINAL' as StabilityTier, components: undefined, autonomousPaused: false, recoveryOnly: false };
  }, [events]);
}

function ArcGauge({ score, arcColor }: { score: number; arcColor: string }) {
  const radius = 44;
  const circumference = Math.PI * radius; // Half circle
  const offset = circumference * (1 - score);

  return (
    <svg width="120" height="68" viewBox="0 0 120 68" className="block">
      {/* Background arc */}
      <path
        d="M 10 60 A 44 44 0 0 1 110 60"
        fill="none"
        stroke="currentColor"
        className="text-border"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Value arc */}
      <path
        d="M 10 60 A 44 44 0 0 1 110 60"
        fill="none"
        stroke={arcColor}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={`${circumference}`}
        strokeDashoffset={`${offset}`}
        style={{ transition: 'stroke-dashoffset 1s ease, stroke 0.5s ease' }}
      />
    </svg>
  );
}

export function CognitionStabilityMeter() {
  const { score, tier, components, autonomousPaused, recoveryOnly } = useStabilityData();
  const cfg = TIER_CONFIG[tier];
  const percent = Math.round(score * 100);

  const TrendIcon = score >= 0.8 ? TrendingUp : score >= 0.4 ? Minus : TrendingDown;

  return (
    <div
      className="bg-bg-surface border border-border rounded-lg p-4 overflow-hidden"
      style={{ background: cfg.bgGlow }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <Gauge className="w-3 h-3" />
          Cognition Stability
        </h3>
        <div className={`flex items-center gap-1 font-mono text-[9px] font-bold ${cfg.color}`}>
          <TrendIcon className="w-3 h-3" />
          {cfg.label}
        </div>
      </div>

      {/* Gauge */}
      <div className="flex flex-col items-center -mt-1">
        <div className="relative">
          <ArcGauge score={score} arcColor={cfg.arcColor} />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center">
            <div className={`font-mono text-2xl font-bold ${cfg.color}`}>
              {percent}
            </div>
          </div>
        </div>
      </div>

      {/* Status flags */}
      {(autonomousPaused || recoveryOnly) && (
        <div className="mt-3 flex gap-2 justify-center">
          {autonomousPaused && (
            <span className="font-mono text-[8px] uppercase tracking-widest bg-amber-400/10 text-amber-400 border border-amber-400/30 px-2 py-0.5 rounded">
              Autonomous Paused
            </span>
          )}
          {recoveryOnly && (
            <span className="font-mono text-[8px] uppercase tracking-widest bg-red-400/10 text-red-400 border border-red-400/30 px-2 py-0.5 rounded animate-pulse">
              Recovery Only
            </span>
          )}
        </div>
      )}

      {/* Component scores */}
      {components && (
        <div className="mt-3 pt-3 border-t border-border/50 grid grid-cols-2 gap-x-4 gap-y-1">
          {Object.entries(components).map(([key, val]) => (
            <div key={key} className="flex justify-between items-center">
              <span className="text-[9px] text-text-faint capitalize">
                {key.replace('Score', '')}
              </span>
              <span className={`font-mono text-[9px] font-bold ${
                (val as number) >= 0.8 ? 'text-green-400' :
                (val as number) >= 0.5 ? 'text-amber-400' : 'text-red-400'
              }`}>
                {Math.round((val as number) * 100)}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
