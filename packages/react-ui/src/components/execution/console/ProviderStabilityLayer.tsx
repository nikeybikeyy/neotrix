import React from 'react';
import { Server, Zap } from 'lucide-react';
import { useConsoleStream } from './realtime-console-stream';

export function ProviderStabilityLayer() {
  const { providerState } = useConsoleStream();

  // Convert the object into an array for rendering
  const providers = Object.entries(providerState).map(([id, profile]: [string, any]) => ({
    id,
    status: profile.recentFailureRate > 0.1 ? 'DEGRADED' : 'OPTIMAL',
    latency: `${Math.round(profile.p95LatencyMs)}ms`,
    cost: 'Live', // Simplification for UI
    route: profile.thermalSensitivity === 'HIGH' && profile.recentFailureRate > 0 ? 'Fallback' : 'Active'
  }));

  if (providers.length === 0) {
    return (
      <div className="flex flex-col h-full bg-bg-surface border border-border rounded-lg overflow-hidden">
         <div className="p-4 border-b border-border/50 bg-bg-base flex justify-between items-center">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
              <Server className="w-3 h-3" />
              Provider Stability
            </h2>
         </div>
         <div className="flex items-center justify-center flex-1 text-xs text-text-muted font-mono">
           Awaiting provider arbitration state...
         </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-bg-surface border border-border rounded-lg overflow-hidden">
      <div className="p-4 border-b border-border/50 bg-bg-base flex justify-between items-center">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <Server className="w-3 h-3" />
          Provider Stability
        </h2>
        <div className="flex items-center gap-1 text-[10px] text-text-muted font-mono">
          <Zap className="w-3 h-3 text-amber" /> Arbitration Active
        </div>
      </div>

      <div className="p-0 flex-1 overflow-y-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-bg-base text-[10px] uppercase text-text-faint border-b border-border/50">
            <tr>
              <th className="px-4 py-2 font-medium">Provider</th>
              <th className="px-4 py-2 font-medium">Latency (p95)</th>
              <th className="px-4 py-2 font-medium">Cost</th>
              <th className="px-4 py-2 font-medium">Active Route</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {providers.map((p) => (
              <tr key={p.id} className="hover:bg-bg-elevated transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${p.status === 'OPTIMAL' ? 'bg-green' : 'bg-amber animate-pulse'}`} />
                    <span className="font-mono text-text-primary">{p.id}</span>
                  </div>
                </td>
                <td className={`px-4 py-3 font-mono ${p.status === 'DEGRADED' ? 'text-amber' : 'text-text-muted'}`}>
                  {p.latency}
                </td>
                <td className="px-4 py-3 font-mono text-text-muted">{p.cost}</td>
                <td className="px-4 py-3 text-text-muted truncate max-w-[100px]">{p.route}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
