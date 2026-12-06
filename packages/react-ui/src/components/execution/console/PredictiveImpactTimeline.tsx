import React from 'react';
import { TrendingDown, AlertTriangle } from 'lucide-react';
import { useConsoleStream } from './realtime-console-stream';
import { PredictionDecayVisualizer } from './prediction-decay-visualizer';

export function PredictiveImpactTimeline() {
  const { riskExposures } = useConsoleStream();
  const predictions = riskExposures.filter(r => r.validity && !r.validity.isStale);

  return (
    <div className="flex flex-col h-full bg-bg-surface border border-border rounded-lg overflow-hidden">
      <div className="p-4 border-b border-border/50 bg-bg-base flex justify-between items-center">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <TrendingDown className="w-3 h-3" />
          Predictive Impact Timeline
        </h2>
      </div>

      <div className="p-6 flex-1 relative overflow-x-auto">
        <div className="min-w-[600px] h-full relative">
          {/* Main timeline axis */}
          <div className="absolute top-1/2 left-0 right-0 h-px bg-border" />

          {/* Current Time Marker */}
          <div className="absolute top-0 bottom-0 left-[20%] w-px bg-blue-500/30 border-l border-dashed border-blue-500/50">
            <div className="absolute -top-4 -left-3 text-[9px] text-blue-400 font-mono bg-bg-surface px-1">NOW</div>
          </div>

          {predictions.length === 0 ? (
             <div className="absolute top-[45%] left-[30%] text-text-muted text-xs font-mono">
               No active predictions...
             </div>
          ) : (
            predictions.map((pred, idx) => {
              // Calculate visual position roughly based on time horizon (max 12h)
              const horizonMs = pred.validity.validUntil - Date.now();
              const hoursToHorizon = horizonMs / (1000 * 60 * 60);
              // Map 0-12h to 20% - 90% left offset
              const leftPercent = Math.max(20, Math.min(90, 20 + (hoursToHorizon / 12) * 70));
              
              // Alternate top/bottom
              const topPercent = idx % 2 === 0 ? 30 : 70;

              return (
                <div key={pred.id || idx} className="absolute group cursor-pointer" style={{ top: `${topPercent}%`, left: `${leftPercent}%` }}>
                  <div className={`w-3 h-3 rounded-full absolute -left-1.5 -top-1.5 ${pred.severity === 'CRITICAL' ? 'bg-danger animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.4)]' : 'bg-amber shadow-[0_0_10px_rgba(245,158,11,0.4)]'}`} />
                  <div className={`absolute ${idx % 2 === 0 ? 'top-4' : 'bottom-4'} left-0 w-48 text-xs bg-bg-elevated p-2 border border-border rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none`}>
                    <div className={`font-bold mb-1 ${pred.severity === 'CRITICAL' ? 'text-danger' : 'text-amber'}`}>{pred.title || 'Predicted Risk'}</div>
                    <div className="text-[10px] text-text-muted mb-2">{pred.summary}</div>
                    <PredictionDecayVisualizer prediction={pred} />
                  </div>
                  <div className={`absolute ${idx % 2 === 0 ? '-top-6' : 'top-4'} -left-4 text-[10px] font-mono text-text-faint`}>
                    T+{Math.round(hoursToHorizon * 10) / 10}h
                  </div>
                </div>
              );
            })
          )}

        </div>
      </div>
    </div>
  );
}
