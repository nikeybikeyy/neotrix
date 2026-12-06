import React, { useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { Globe, GitMerge, AlertTriangle } from 'lucide-react';

/**
 * regional-coherence-map.tsx
 * Phase 17: Multi-Region Cognitive Federation
 *
 * A matrix visualizing coherence agreement between different regions,
 * alerting on split-brain scenarios.
 */

export function RegionalCoherenceMap() {
  const { events } = useConsoleStream();

  const { status, regions } = useMemo(() => {
    // Look for arbitration events or trust degradation which implies cross-region issues
    const arbitrations = events.filter(e => e.metadata?.arbitrationEventType === 'ARBITRATION_RESOLVED');
    const recentArb = arbitrations.length > 0 ? arbitrations[arbitrations.length - 1] : null;
    
    // We mock 3 regions
    const rgs = ['us-east-1', 'eu-central-1', 'ap-northeast-1'];
    
    if (recentArb && recentArb.metadata?.resolution === 'CONSTITUTIONAL_TIE_BREAK') {
      return { status: 'SPLIT_BRAIN_RECOVERING', regions: rgs };
    }
    
    if (recentArb && recentArb.metadata?.resolution === 'IRRECONCILABLE_DIVERGENCE') {
      return { status: 'DIVERGED', regions: rgs };
    }

    return { status: 'COHERENT', regions: rgs };
  }, [events]);

  return (
    <div className="bg-bg-surface border border-border rounded-lg overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-border/50 bg-bg-base flex items-center justify-between shrink-0">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <Globe className="w-3 h-3" />
          Regional Coherence Map
        </h3>
        {status === 'COHERENT' ? (
          <span className="font-mono text-[8px] text-green-400 bg-green-400/10 px-1.5 py-0.5 rounded border border-green-400/30">
            GLOBAL CONSENSUS
          </span>
        ) : status === 'SPLIT_BRAIN_RECOVERING' ? (
          <span className="font-mono text-[8px] text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded border border-amber-400/30 animate-pulse">
            TIE-BREAK ACTIVE
          </span>
        ) : (
           <span className="font-mono text-[8px] text-red-400 bg-red-400/10 px-1.5 py-0.5 rounded border border-red-400/30 animate-pulse">
            DIVERGED
          </span>
        )}
      </div>

      <div className="flex-1 p-4 flex flex-col justify-center">
         <div className="grid grid-cols-3 grid-rows-3 gap-1 relative">
            {/* Simple Matrix Visualization */}
            {/* Top-Left: Empty */}
            <div></div>
            {/* Headers */}
            <div className="flex justify-center items-end pb-2 font-mono text-[8px] text-text-faint rotate-[-45deg] origin-bottom-left">EU-CENTRAL-1</div>
            <div className="flex justify-center items-end pb-2 font-mono text-[8px] text-text-faint rotate-[-45deg] origin-bottom-left">AP-NORTHEAST-1</div>
            
            {/* Row 1: US-EAST-1 */}
            <div className="flex justify-end items-center pr-2 font-mono text-[8px] text-text-faint">US-EAST-1</div>
            <div className={`aspect-square rounded border flex items-center justify-center ${status !== 'DIVERGED' ? 'bg-green-500/20 border-green-500/50' : 'bg-red-500/20 border-red-500/50'}`}>
               {status !== 'DIVERGED' ? <GitMerge className="w-3 h-3 text-green-400" /> : <AlertTriangle className="w-3 h-3 text-red-400" />}
            </div>
            <div className={`aspect-square rounded border flex items-center justify-center ${status === 'COHERENT' ? 'bg-green-500/20 border-green-500/50' : 'bg-amber-500/20 border-amber-500/50'}`}>
               {status === 'COHERENT' ? <GitMerge className="w-3 h-3 text-green-400" /> : <AlertTriangle className="w-3 h-3 text-amber-400" />}
            </div>
            
            {/* Row 2: EU-CENTRAL-1 */}
            <div className="flex justify-end items-center pr-2 font-mono text-[8px] text-text-faint">EU-CENTRAL-1</div>
            <div className="aspect-square bg-bg-base/50 rounded border border-border/20"></div> {/* Self comparison */}
            <div className={`aspect-square rounded border flex items-center justify-center ${status === 'COHERENT' ? 'bg-green-500/20 border-green-500/50' : 'bg-red-500/20 border-red-500/50'}`}>
               {status === 'COHERENT' ? <GitMerge className="w-3 h-3 text-green-400" /> : <AlertTriangle className="w-3 h-3 text-red-400" />}
            </div>
         </div>
         
         <div className="mt-4 text-[9px] text-text-muted text-center">
            {status === 'COHERENT' ? 'All regions share a unified causal history.' : 'Causal divergence detected between regions.'}
         </div>
      </div>
    </div>
  );
}
