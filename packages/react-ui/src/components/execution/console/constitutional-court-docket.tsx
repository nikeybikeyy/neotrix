import React, { useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { Scale, Gavel, FileWarning, CheckCircle } from 'lucide-react';

/**
 * constitutional-court-docket.tsx
 * Phase 21: Semantic Constitutional Court
 *
 * Visualizes active cases awaiting judgment, historical rulings (precedents),
 * and the active bench of Constitutional Judges.
 */

interface DocketCase {
  caseId: string;
  domain: string;
  term: string;
  status: 'DOCKETED' | 'DELIBERATING' | 'JUDGMENT_ISSUED';
  precedent?: string;
  updatedAt: number;
}

export function ConstitutionalCourtDocket() {
  const { events } = useConsoleStream();

  const cases = useMemo(() => {
    const docket = new Map<string, DocketCase>();

    // Scan for docket escalations
    events.filter(e => e.type === 'court_docket_escalation').forEach(e => {
       const cid = e.metadata?.caseId as string;
       if (!cid) return;
       docket.set(cid, {
         caseId: cid,
         domain: e.metadata?.domain as string || 'unknown',
         term: e.metadata?.term as string || 'unknown',
         status: 'DOCKETED',
         updatedAt: e.timestamp
       });
    });

    // Scan for judgments
    events.filter(e => e.type === 'semantic_judgment').forEach(e => {
       const cid = e.metadata?.caseId as string;
       if (!cid || !docket.has(cid)) return;
       
       const courtCase = docket.get(cid)!;
       courtCase.status = 'JUDGMENT_ISSUED';
       courtCase.precedent = e.metadata?.decision as string;
       courtCase.updatedAt = e.timestamp;
    });

    return Array.from(docket.values()).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5);
  }, [events]);

  return (
    <div className="bg-bg-surface border border-border rounded-lg overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-border/50 bg-bg-base flex items-center justify-between shrink-0">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <Gavel className="w-3 h-3" />
          Semantic Constitutional Court
        </h3>
        <span className="text-[8px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30 flex items-center gap-1">
          <Scale className="w-2 h-2" />
          SUPREME ARBITRATION ACTIVE
        </span>
      </div>

      <div className="flex-1 overflow-y-auto min-h-[100px]">
         {cases.length === 0 ? (
            <div className="h-full flex items-center justify-center text-text-faint text-[10px] uppercase tracking-widest p-4 text-center">
               Docket Clear
            </div>
         ) : (
            <div className="divide-y divide-border/40">
               {cases.map(c => (
                  <div key={c.caseId} className="px-4 py-3 flex flex-col gap-2 hover:bg-bg-elevated transition-colors">
                     <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                           {c.status === 'JUDGMENT_ISSUED' ? <CheckCircle className="w-3 h-3 text-green-400" /> : <FileWarning className="w-3 h-3 text-red-400" />}
                           <span className="font-mono text-[10px] font-bold text-text-primary uppercase tracking-wider">
                              {c.domain} / {c.term}
                           </span>
                        </div>
                        <span className={`font-mono text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                           c.status === 'DOCKETED' ? 'text-red-400 border-red-400/30 bg-red-400/10' :
                           c.status === 'DELIBERATING' ? 'text-amber-400 border-amber-400/30 bg-amber-400/10' :
                           'text-green-400 border-green-400/30 bg-green-400/10'
                        }`}>
                           {c.status}
                        </span>
                     </div>
                     <div className="flex items-center gap-3">
                        <span className="text-[9px] text-text-faint font-mono">
                           Case: {c.caseId.slice(-8)}
                        </span>
                        {c.precedent && (
                           <span className="text-[9px] text-text-faint font-mono">
                              Precedent: <span className="text-blue-300">{c.precedent}</span>
                           </span>
                        )}
                     </div>
                  </div>
               ))}
            </div>
         )}
      </div>
    </div>
  );
}
