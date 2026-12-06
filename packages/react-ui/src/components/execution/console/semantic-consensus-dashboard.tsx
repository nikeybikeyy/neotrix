import React, { useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { CheckCircle2, XCircle, Lock, Unlock, Scale } from 'lucide-react';

/**
 * semantic-consensus-dashboard.tsx
 * Phase 19: Federated Semantic Consensus
 *
 * Visualizes active semantic mutation proposals, regional votes, ratification status,
 * and constitutional meaning locks.
 */

interface DashboardProposal {
  proposalId: string;
  domain: string;
  version: string;
  proposerRegionId: string;
  status: 'PENDING' | 'RATIFIED' | 'REJECTED' | 'QUARANTINED';
  isLocked: boolean;
}

export function SemanticConsensusDashboard() {
  const { events } = useConsoleStream();

  const proposals = useMemo(() => {
    // We infer proposal status from the stream for observability
    const items = new Map<string, DashboardProposal>();
    
    // First, find all proposals
    events.filter(e => e.type === 'semantic_mutation_proposal').forEach(e => {
       const pid = e.metadata?.proposalId as string;
       if (!pid) return;
       items.set(pid, {
         proposalId: pid,
         domain: e.metadata?.domain as string || 'unknown',
         version: e.metadata?.version as string || 'vX',
         proposerRegionId: e.regionId || 'unknown',
         status: 'PENDING',
         isLocked: ['governance', 'replay', 'severity'].includes(e.metadata?.domain as string)
       });
    });

    // Then update status based on resolution/violation events
    events.forEach(e => {
       if (e.type === 'constitutional_violation') {
          // If a violation mentions a domain, we might quarantine associated proposals (mock UI logic)
          Array.from(items.values()).forEach(p => {
             if (p.domain === e.metadata?.domain) p.status = 'QUARANTINED';
          });
       } else if (e.type === 'governance') {
          // A CONTRACT_PUBLISHED event implies RATIFICATION
          if (e.metadata?.contractEventType === 'CONTRACT_PUBLISHED') {
             Array.from(items.values()).forEach(p => {
                if (p.domain === e.metadata?.domain && p.version === e.metadata?.version) {
                   p.status = 'RATIFIED';
                }
             });
          }
       }
    });

    return Array.from(items.values()).reverse().slice(0, 5);
  }, [events]);

  return (
    <div className="bg-bg-surface border border-border rounded-lg overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-border/50 bg-bg-base flex items-center justify-between shrink-0">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <Scale className="w-3 h-3" />
          Semantic Consensus
        </h3>
        <span className="text-[8px] font-mono text-text-muted bg-bg-elevated px-1.5 py-0.5 rounded border border-border/50 flex items-center gap-1">
          <Lock className="w-2 h-2 text-red-400" />
          CONSTITUTIONAL LOCKS ACTIVE
        </span>
      </div>

      <div className="flex-1 overflow-y-auto min-h-[100px]">
         {proposals.length === 0 ? (
            <div className="h-full flex items-center justify-center text-text-faint text-[10px] uppercase tracking-widest p-4 text-center">
               No Active Proposals
            </div>
         ) : (
            <div className="divide-y divide-border/40">
               {proposals.map(p => (
                  <div key={p.proposalId} className="px-4 py-3 flex flex-col gap-2 hover:bg-bg-elevated transition-colors">
                     <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                           {p.isLocked ? <Lock className="w-3 h-3 text-red-400" /> : <Unlock className="w-3 h-3 text-green-400" />}
                           <span className="font-mono text-[10px] font-bold text-text-primary uppercase tracking-wider">
                              {p.domain} {p.version}
                           </span>
                        </div>
                        <span className={`font-mono text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                           p.status === 'PENDING' ? 'text-amber-400 border-amber-400/30 bg-amber-400/10' :
                           p.status === 'RATIFIED' ? 'text-green-400 border-green-400/30 bg-green-400/10' :
                           'text-red-400 border-red-400/30 bg-red-400/10'
                        }`}>
                           {p.status}
                        </span>
                     </div>
                     <div className="flex items-center gap-3">
                        <span className="text-[9px] text-text-faint font-mono">
                           Proposer: <span className="text-orange-300">{p.proposerRegionId}</span>
                        </span>
                        <span className="text-[9px] text-text-faint font-mono">
                           ID: {p.proposalId.slice(-8)}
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
