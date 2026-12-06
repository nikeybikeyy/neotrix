import React, { useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { Network, ArrowRightLeft, ShieldAlert } from 'lucide-react';

/**
 * federation-topology-viewer.tsx
 * Phase 17: Multi-Region Cognitive Federation
 *
 * Visual map of regional nodes, showing active links, federation traffic,
 * and thermal isolation points.
 */

interface TopologyNode {
  regionId: string;
  isLocal: boolean;
  isIsolated: boolean;
  isolationLoad?: number;
}

interface TopologyLink {
  fromRegion: string;
  toRegion: string;
  status: 'ACTIVE' | 'ISOLATED';
}

function useTopologyData() {
  const { events } = useConsoleStream();

  return useMemo(() => {
    // Extract thermal isolation events
    const isolationEvents = events.filter((e) => e.metadata?.isolationEventType === 'THERMAL_ISOLATION_TOGGLE');

    // Build current isolation state map
    const isolationState = new Map<string, { isolated: boolean; load: number }>();
    isolationEvents.forEach((e) => {
      const region = e.metadata?.targetRegion as string;
      const status = e.metadata?.status as string;
      const load = e.metadata?.loadFactor as number;
      if (region) {
        isolationState.set(region, { isolated: status === 'ACTIVATED', load });
      }
    });

    const localRegion = 'us-east-1';
    
    // We mock known regions for the topology map if they haven't emitted events yet
    const knownRegions = ['eu-central-1', 'ap-northeast-1', 'us-west-2'];
    
    const nodes: TopologyNode[] = [
      { regionId: localRegion, isLocal: true, isIsolated: false },
    ];

    const links: TopologyLink[] = [];

    knownRegions.forEach((region) => {
      const state = isolationState.get(region);
      nodes.push({
        regionId: region,
        isLocal: false,
        isIsolated: state?.isolated ?? false,
        isolationLoad: state?.load,
      });

      links.push({
        fromRegion: region,
        toRegion: localRegion,
        status: state?.isolated ? 'ISOLATED' : 'ACTIVE',
      });
    });

    return { nodes, links };
  }, [events]);
}

export function FederationTopologyViewer() {
  const { nodes, links } = useTopologyData();

  return (
    <div className="bg-bg-surface border border-border rounded-lg overflow-hidden p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <Network className="w-3 h-3" />
          Federation Topology
        </h3>
      </div>

      <div className="flex flex-col gap-3 relative">
        {/* Local Node */}
        {nodes.filter(n => n.isLocal).map(local => (
          <div key={local.regionId} className="flex flex-col items-center z-10 mb-4">
            <div className="bg-blue-500/20 border-2 border-blue-500/50 rounded-full w-12 h-12 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.3)]">
              <Network className="w-5 h-5 text-blue-400" />
            </div>
            <span className="text-[10px] font-mono text-blue-300 font-bold mt-2 uppercase tracking-wider">{local.regionId}</span>
            <span className="text-[8px] text-text-faint uppercase tracking-widest">Local Substrate</span>
          </div>
        ))}

        {/* Links to Remote Nodes */}
        <div className="grid grid-cols-3 gap-2 w-full z-10 relative">
           {/* Mock connector lines (CSS based for simplicity in this demo) */}
           <div className="absolute top-0 left-1/2 w-full h-[1px] -translate-x-1/2 -translate-y-8 flex justify-between px-10">
              {/* Lines would ideally be SVG drawn between nodes, but this gives a topology feel */}
           </div>

          {nodes.filter(n => !n.isLocal).map(remote => {
            const link = links.find(l => l.fromRegion === remote.regionId);
            const isIsolated = link?.status === 'ISOLATED';

            return (
              <div key={remote.regionId} className="flex flex-col items-center">
                <div className={`mb-2 flex flex-col items-center ${isIsolated ? 'text-red-400' : 'text-green-400 opacity-50'}`}>
                  {isIsolated ? <ShieldAlert className="w-4 h-4" /> : <ArrowRightLeft className="w-4 h-4" />}
                </div>
                
                <div className={`border-2 rounded-full w-10 h-10 flex items-center justify-center transition-all ${
                  isIsolated 
                    ? 'bg-red-500/10 border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.2)]' 
                    : 'bg-green-500/10 border-green-500/30'
                }`}>
                  <Network className={`w-4 h-4 ${isIsolated ? 'text-red-400' : 'text-green-400'}`} />
                </div>
                
                <span className={`text-[9px] font-mono font-bold mt-2 uppercase tracking-wider ${isIsolated ? 'text-red-400' : 'text-text-muted'}`}>
                  {remote.regionId}
                </span>
                
                {isIsolated && (
                   <span className="text-[8px] text-red-400 font-mono mt-0.5 animate-pulse text-center">
                     SHEDDING ({(remote.isolationLoad! * 100).toFixed(0)}%)
                   </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
