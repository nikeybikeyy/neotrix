import React, { useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { Database, CheckCircle2, Clock, Check } from 'lucide-react';

/**
 * consensus-replication-monitor.tsx
 * Phase 17: Multi-Region Cognitive Federation
 *
 * Tracks the quorum status of the replay ledger, showing pending replications
 * and global commit states.
 */

interface ConsensusEntry {
  sequenceId: string;
  hash: string;
  acks: string[];
  status: 'PENDING' | 'QUORUM_REACHED';
  timestamp: number;
}

export function ConsensusReplicationMonitor() {
  const { events } = useConsoleStream();

  const replications = useMemo(() => {
    // For this UI, we extract QUORUM_REACHED events to show successful commits,
    // and recent 'execution' events as PENDING until a quorum event matches them.
    const allExecution = events.filter(e => e.type === 'execution' || e.type === 'governance');
    const quorumEvents = events.filter(e => e.metadata?.consensusEventType === 'QUORUM_REACHED');
    
    const quorumMap = new Map(quorumEvents.map(q => [q.metadata?.sequenceId as string, q]));

    const entries: ConsensusEntry[] = [];
    
    // Show last 5 execution events and their quorum status
    const recentEvents = allExecution.reverse().slice(0, 5);
    
    for (const e of recentEvents) {
      // In a real system we'd extract the actual sequenceId from the event payload.
      // Mocking matching logic here since sequenceId isn't on the base event in this demo.
      const mockSeq = `seq-${e.id.substring(0,6)}`; 
      const q = Array.from(quorumMap.values()).find(q => q.timestamp! > e.timestamp!);

      if (q) {
        entries.push({
          sequenceId: q.metadata?.sequenceId as string || mockSeq,
          hash: (q.metadata?.hash as string)?.substring(0, 8) || 'xxxx',
          acks: (q.metadata?.acknowledgments as string[]) || ['us-east-1', 'eu-central-1'],
          status: 'QUORUM_REACHED',
          timestamp: q.timestamp || Date.now()
        });
      } else {
        entries.push({
          sequenceId: mockSeq,
          hash: 'xxxx',
          acks: ['us-east-1'],
          status: 'PENDING',
          timestamp: e.timestamp || Date.now()
        });
      }
    }
    
    return entries;
  }, [events]);

  return (
    <div className="bg-bg-surface border border-border rounded-lg overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-border/50 bg-bg-base flex items-center justify-between shrink-0">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <Database className="w-3 h-3" />
          Consensus Replication
        </h3>
        <span className="text-[8px] font-mono text-text-muted">
          QUORUM: 2/3 REGIONS
        </span>
      </div>

      <div className="flex-1 overflow-y-auto min-h-[100px] p-2">
        {replications.length === 0 ? (
          <div className="h-full flex items-center justify-center text-text-faint text-[10px] uppercase tracking-widest text-center">
            Waiting for Ledger Entries
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {replications.map((rep) => (
              <div key={rep.sequenceId} className={`p-2 rounded border ${rep.status === 'QUORUM_REACHED' ? 'bg-green-500/5 border-green-500/20' : 'bg-bg-elevated border-border'}`}>
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center gap-2">
                    {rep.status === 'QUORUM_REACHED' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                    )}
                    <span className="font-mono text-[10px] font-bold text-text-primary">
                      {rep.sequenceId}
                    </span>
                  </div>
                  <span className={`font-mono text-[8px] px-1.5 py-0.5 rounded ${rep.status === 'QUORUM_REACHED' ? 'bg-green-400/10 text-green-400' : 'bg-amber-400/10 text-amber-400'}`}>
                    {rep.status === 'QUORUM_REACHED' ? 'GLOBAL COMMITTED' : 'LOCAL COMMITTED'}
                  </span>
                </div>
                
                <div className="flex items-center justify-between mt-2 pl-5">
                   <div className="flex gap-1">
                      {rep.acks.map(ack => (
                         <div key={ack} className="flex items-center gap-1 bg-bg-base border border-border/50 rounded px-1 py-0.5">
                            <Check className="w-2.5 h-2.5 text-green-400" />
                            <span className="text-[8px] font-mono text-text-muted">{ack}</span>
                         </div>
                      ))}
                   </div>
                   <span className="font-mono text-[9px] text-text-faint">
                      HASH:{rep.hash}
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
