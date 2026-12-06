import React, { useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { BookOpen, FileCheck, AlertTriangle } from 'lucide-react';

/**
 * contract-version-tracker.tsx
 * Phase 18: Federated Semantic Calibration
 *
 * Tracks active semantic contract versions globally, highlighting regions
 * that are lagging behind or exhibiting semantic fragmentation.
 */

interface ContractEntry {
  domain: string;
  version: string;
  publishedAt: number;
  laggingRegions: string[];
}

export function ContractVersionTracker() {
  const { events } = useConsoleStream();

  const activeContracts = useMemo(() => {
    // Look for contract publish events
    const publishes = events.filter(e => e.metadata?.contractEventType === 'CONTRACT_PUBLISHED');
    
    // Build latest map
    const latest = new Map<string, ContractEntry>();
    
    // Add defaults
    latest.set('core', { domain: 'core', version: 'v1.0', publishedAt: Date.now() - 86400000, laggingRegions: [] });
    latest.set('severity', { domain: 'severity', version: 'v1.0', publishedAt: Date.now() - 86400000, laggingRegions: [] });
    latest.set('trust', { domain: 'trust', version: 'v1.0', publishedAt: Date.now() - 86400000, laggingRegions: [] });
    latest.set('governance', { domain: 'governance', version: 'v1.0', publishedAt: Date.now() - 86400000, laggingRegions: [] });

    publishes.forEach(e => {
       const domain = e.metadata?.domain as string;
       const version = e.metadata?.version as string;
       if (domain && version) {
          latest.set(domain, {
             domain,
             version,
             publishedAt: e.timestamp || Date.now(),
             laggingRegions: [] // Mock lagging region logic
          });
       }
    });

    // Mock a lagging region for demonstration if there's drift
    const drifts = events.filter(e => e.type === 'semantic_drift');
    if (drifts.length > 0) {
       const d = drifts[drifts.length - 1];
       const targetDomain = d.metadata?.domain as string;
       const region = d.regionId || 'unknown';
       if (targetDomain && latest.has(targetDomain)) {
          latest.get(targetDomain)!.laggingRegions.push(region);
       }
    }

    return Array.from(latest.values());
  }, [events]);

  return (
    <div className="bg-bg-surface border border-border rounded-lg overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-border/50 bg-bg-base flex items-center justify-between shrink-0">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <BookOpen className="w-3 h-3" />
          Semantic Contracts
        </h3>
        <span className="text-[8px] font-mono text-text-muted bg-bg-elevated px-1.5 py-0.5 rounded border border-border/50">
          GLOBAL REGISTRY
        </span>
      </div>

      <div className="flex-1 overflow-y-auto min-h-[100px] p-4 flex flex-col gap-3">
         {activeContracts.map(c => (
            <div key={c.domain} className="flex flex-col gap-1.5">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                     <FileCheck className="w-3 h-3 text-blue-400" />
                     <span className="text-[10px] uppercase tracking-widest font-bold text-text-primary">
                        {c.domain}
                     </span>
                  </div>
                  <span className="font-mono text-[9px] font-bold text-green-400 bg-green-400/10 px-1.5 py-0.5 rounded border border-green-400/30">
                     {c.version}
                  </span>
               </div>
               
               {c.laggingRegions.length > 0 && (
                  <div className="flex items-center gap-1.5 mt-1 pl-5">
                     <AlertTriangle className="w-3 h-3 text-amber-500" />
                     <span className="text-[9px] text-amber-400 font-mono">
                        Lagging: {c.laggingRegions.join(', ')}
                     </span>
                  </div>
               )}
            </div>
         ))}
      </div>
    </div>
  );
}
