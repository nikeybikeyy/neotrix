import React, { useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { History, Milestone, Users, AlertOctagon } from 'lucide-react';

/**
 * constitutional-epoch-timeline.tsx
 * Phase 22: Constitutional Evolution & Epoch Migration
 *
 * Visualizes the active Constitutional Epoch, pending Amendments, 
 * and the migration status of regions.
 */

export function ConstitutionalEpochTimeline() {
  const { events } = useConsoleStream();

  const epochState = useMemo(() => {
    let currentEpoch = 'v1.0';
    let pendingAmendment: { target: string, active: boolean } | null = null;
    const migrations = new Map<string, string>();

    events.forEach(e => {
       if (e.type === 'epoch_advancement') {
          currentEpoch = e.metadata?.targetEpochVersion as string || currentEpoch;
          pendingAmendment = null;
          migrations.clear(); // Reset migrations on new epoch
       }
       else if (e.type === 'amendment_proposal') {
          pendingAmendment = { target: e.metadata?.targetEpochVersion as string, active: true };
       }
       else if (e.type === 'epoch_migration_status') {
          const region = e.metadata?.regionId as string || 'unknown';
          const state = e.metadata?.migrationState as string;
          migrations.set(region, state);
       }
    });

    return { currentEpoch, pendingAmendment, migrations: Array.from(migrations.entries()) };
  }, [events]);

  return (
    <div className="bg-bg-surface border-y border-purple-500/30 overflow-hidden flex flex-col w-full relative z-20 shadow-[0_0_20px_rgba(168,85,247,0.05)]">
      
      <div className="p-3 bg-gradient-to-r from-purple-900/10 to-transparent flex items-center justify-between">
        <div className="flex items-center gap-3">
           <div className="p-1.5 bg-purple-500/20 rounded border border-purple-500/40">
              <History className="w-4 h-4 text-purple-400" />
           </div>
           <div>
              <h3 className="text-[11px] font-black uppercase tracking-widest text-purple-300">
                Constitutional Epoch
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                 <span className="font-mono text-xs font-bold text-white tracking-wider">
                    {epochState.currentEpoch}
                 </span>
                 <span className="text-[9px] font-mono text-purple-400/70">
                    ACTIVE
                 </span>
              </div>
           </div>
        </div>

        {epochState.pendingAmendment && (
           <div className="flex items-center gap-2 animate-pulse">
              <span className="text-[9px] font-mono text-amber-400 border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 rounded">
                 AMENDMENT PENDING: {epochState.pendingAmendment.target}
              </span>
           </div>
        )}
      </div>

      {epochState.migrations.length > 0 && (
         <div className="p-2 bg-black/20 border-t border-purple-500/10 flex items-center gap-4 overflow-x-auto hide-scrollbar">
            {epochState.migrations.map(([region, state]) => (
               <div key={region} className="flex items-center gap-1.5 shrink-0">
                  {state === 'STABLE' ? (
                     <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]" />
                  ) : (
                     <div className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)] animate-ping" />
                  )}
                  <span className="font-mono text-[9px] text-text-muted">
                     {region}
                  </span>
               </div>
            ))}
         </div>
      )}
    </div>
  );
}
