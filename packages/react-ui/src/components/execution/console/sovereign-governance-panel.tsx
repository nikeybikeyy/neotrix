import React, { useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { Shield, ShieldAlert, ShieldCheck } from 'lucide-react';

/**
 * sovereign-governance-panel.tsx
 * Phase 17: Multi-Region Cognitive Federation
 *
 * Dashboard for viewing local sovereign rules vs global constitutional baselines,
 * highlighting any rejected cross-region traffic (Sovereignty Violations).
 */

interface Violation {
  eventId: string;
  type: string;
  reason: string;
  sourceRegion: string;
  domain: string;
  timestamp: number;
}

export function SovereignGovernancePanel() {
  const { events } = useConsoleStream();

  const violations = useMemo(() => {
    return events
      .filter((e) => e.type === 'sovereignty_violation')
      .map((e) => ({
        eventId: e.id,
        type: (e.metadata?.violationType as string) ?? 'UNKNOWN_VIOLATION',
        reason: (e.metadata?.reason as string) ?? 'Unknown reason',
        sourceRegion: (e.metadata?.sourceRegion as string) ?? 'unknown',
        domain: e.sovereigntyDomainId ?? 'global',
        timestamp: e.timestamp ?? Date.now(),
      }))
      .reverse()
      .slice(0, 5); // Keep last 5
  }, [events]);

  const constitutionalVersion = useMemo(() => {
    const syncs = events.filter((e) => e.metadata?.constitutionalEventType === 'BASELINE_SYNCHRONIZED');
    return syncs.length > 0 ? (syncs[syncs.length - 1].metadata?.version as string) : 'v1.0.0';
  }, [events]);

  return (
    <div className="bg-bg-surface border border-border rounded-lg overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-border/50 bg-bg-base flex items-center justify-between shrink-0">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <Shield className="w-3 h-3" />
          Sovereign Governance
        </h3>
        <span className="text-[8px] font-mono text-blue-400 bg-blue-400/10 px-1.5 py-0.5 rounded border border-blue-400/30">
          BASELINE {constitutionalVersion}
        </span>
      </div>

      <div className="p-4 bg-bg-elevated/30 border-b border-border/30 shrink-0">
         <div className="flex items-center gap-2 text-text-muted text-xs font-medium">
           <ShieldCheck className="w-4 h-4 text-green-400" />
           Local Domain Isolation Active
         </div>
         <p className="text-[10px] text-text-faint mt-1 pl-6">
           Cross-region intelligence is strictly filtered against local sovereign policy.
         </p>
      </div>

      <div className="flex-1 overflow-y-auto min-h-[100px]">
        {violations.length === 0 ? (
          <div className="h-full flex items-center justify-center text-text-faint text-[10px] uppercase tracking-widest p-4 text-center">
            No Sovereignty Violations
          </div>
        ) : (
          <div className="divide-y divide-border/40">
            {violations.map((v) => (
              <div key={v.eventId} className="px-4 py-3 hover:bg-bg-elevated transition-colors">
                <div className="flex justify-between items-start mb-1 gap-2">
                  <span className="font-mono text-[9px] text-red-400 font-bold uppercase truncate">
                    {v.type}
                  </span>
                  <span className="font-mono text-[8px] text-text-muted shrink-0">
                    {new Date(v.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <div className="text-[10px] text-text-primary mb-1">
                  {v.reason}
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldAlert className="w-3 h-3 text-red-500" />
                  <span className="text-[9px] text-text-faint">
                    Quarantined from <span className="font-mono text-orange-300">{v.sourceRegion}</span> (Domain: {v.domain})
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
