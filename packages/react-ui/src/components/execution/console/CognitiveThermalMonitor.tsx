import React from 'react';
import { Thermometer } from 'lucide-react';
import { useConsoleStream } from './realtime-console-stream';

export function CognitiveThermalMonitor() {
  const { thermalState } = useConsoleStream();

  let thermalColor = 'text-green';
  let thermalBg = 'bg-green/50';
  let thermalBorder = 'border-green/50';
  let thermalGlow = 'bg-green/20';
  
  if (thermalState === 'WARM') {
    thermalColor = 'text-amber';
    thermalBg = 'bg-amber/50';
    thermalBorder = 'border-amber/50';
    thermalGlow = 'bg-amber/20';
  } else if (thermalState === 'HOT' || thermalState === 'CRITICAL') {
    thermalColor = 'text-danger';
    thermalBg = 'bg-danger/50';
    thermalBorder = 'border-danger/50';
    thermalGlow = 'bg-danger/20';
  }

  return (
    <div className="flex flex-col h-full bg-bg-surface border border-border rounded-lg overflow-hidden">
      <div className="p-4 border-b border-border/50 bg-bg-base flex justify-between items-center">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <Thermometer className="w-3 h-3" />
          Thermal State
        </h2>
      </div>

      <div className="p-6 flex-1 flex flex-col justify-center items-center relative">
        {/* State Indicator */}
        <div className="relative mb-6">
          <div className={`absolute inset-0 ${thermalGlow} blur-xl rounded-full`} />
          <div className={`relative w-24 h-24 rounded-full border ${thermalBorder} bg-bg-base flex items-center justify-center`}>
            <span className={`text-xl font-black ${thermalColor} tracking-widest`}>{thermalState}</span>
          </div>
        </div>

        <div className="text-center mb-6">
          <p className="text-sm text-text-primary mb-1">
            {thermalState === 'NOMINAL' ? 'Optimal Execution' : 'Adaptation Pipeline Throttled'}
          </p>
          <p className="text-xs text-text-muted">
            {thermalState === 'NOMINAL' ? 'Full heuristic promotion active.' : 'Selective degradation engaged to stabilize memory pressure.'}
          </p>
        </div>

        <div className="w-full space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-text-muted uppercase tracking-wider text-[10px]">Max Reasoning Depth</span>
            <span className="font-mono text-text-primary bg-bg-elevated px-2 py-0.5 rounded border border-border">
              Cap: {thermalState === 'NOMINAL' ? 12 : thermalState === 'WARM' ? 6 : 2}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-text-muted uppercase tracking-wider text-[10px]">Simulation Gate</span>
            <span className={`font-mono px-2 py-0.5 rounded border ${thermalState === 'NOMINAL' ? 'text-green bg-green/10 border-green/20' : 'text-danger bg-danger/10 border-danger/20'}`}>
              {thermalState === 'NOMINAL' ? 'Open' : 'Restricted'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
