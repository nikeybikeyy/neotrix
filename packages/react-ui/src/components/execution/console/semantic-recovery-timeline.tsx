import React, { useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { ShieldAlert, RefreshCw, CheckCircle2, ShieldHalf } from 'lucide-react';

/**
 * semantic-recovery-timeline.tsx
 * Phase 20: Semantic Recovery & Cognitive Rehabilitation
 *
 * Visualizes the full quarantine -> rehabilitation -> probation -> reintroduction lifecycle.
 */

interface RegionalRecoveryState {
  regionId: string;
  state: 'QUARANTINED' | 'REHABILITATING' | 'PROBATIONARY';
  reason: string;
  updatedAt: number;
}

export function SemanticRecoveryTimeline() {
  const { events } = useConsoleStream();

  const recoveryStates = useMemo(() => {
    const states = new Map<string, RegionalRecoveryState>();

    // Scan governance transitions for quarantine events
    events.filter(e => e.type === 'governance' && e.metadata?.governanceEventType === 'SEMANTIC_STATE_TRANSITION').forEach(e => {
       const state = e.metadata?.newState as string;
       const regionId = e.metadata?.regionId as string;
       
       if (state === 'ACTIVE') {
          states.delete(regionId); // Recovered fully
       } else {
          states.set(regionId, {
             regionId,
             state: state as 'QUARANTINED' | 'REHABILITATING' | 'PROBATIONARY',
             reason: e.metadata?.reason as string,
             updatedAt: e.timestamp
          });
       }
    });

    return Array.from(states.values()).sort((a, b) => b.updatedAt - a.updatedAt);
  }, [events]);

  if (recoveryStates.length === 0) return null; // Hide if no regions are recovering

  return (
    <div className="bg-bg-surface border border-red-500/30 rounded-lg overflow-hidden flex flex-col h-full relative">
      {/* Warning Glow */}
      <div className="absolute inset-0 bg-red-500/5 pointer-events-none animate-pulse" />

      <div className="p-4 border-b border-red-500/30 bg-bg-base flex items-center justify-between shrink-0 relative z-10">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-red-400 flex items-center gap-2">
          <ShieldAlert className="w-3 h-3" />
          Semantic Recovery Protocol Active
        </h3>
        <span className="text-[8px] font-mono text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/30 animate-pulse">
          QUARANTINE ENFORCED
        </span>
      </div>

      <div className="flex-1 overflow-y-auto min-h-[100px] relative z-10">
         <div className="divide-y divide-red-500/20">
            {recoveryStates.map(r => (
               <div key={r.regionId} className="px-4 py-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                     <span className="font-mono text-[10px] font-bold text-orange-300">
                        {r.regionId}
                     </span>
                     <div className="flex items-center gap-1.5">
                        {r.state === 'QUARANTINED' && <ShieldAlert className="w-3 h-3 text-red-400" />}
                        {r.state === 'REHABILITATING' && <RefreshCw className="w-3 h-3 text-amber-400 animate-spin-slow" />}
                        {r.state === 'PROBATIONARY' && <ShieldHalf className="w-3 h-3 text-blue-400" />}
                        <span className={`font-mono text-[9px] font-bold uppercase tracking-wider ${
                           r.state === 'QUARANTINED' ? 'text-red-400' :
                           r.state === 'REHABILITATING' ? 'text-amber-400' :
                           'text-blue-400'
                        }`}>
                           {r.state}
                        </span>
                     </div>
                  </div>
                  <span className="text-[9px] text-text-muted font-mono leading-relaxed">
                     {r.reason}
                  </span>
               </div>
            ))}
         </div>
      </div>
    </div>
  );
}
