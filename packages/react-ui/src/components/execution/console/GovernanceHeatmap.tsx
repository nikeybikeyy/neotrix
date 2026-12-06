import React from 'react';
import { Activity } from 'lucide-react';
import { useConsoleStream } from './realtime-console-stream';

export function GovernanceHeatmap() {
  const { events } = useConsoleStream();
  const rows = ['Finance', 'Security', 'Data Access', 'Operations', 'System'];
  const cols = 12; // 12 time segments
  
  // Aggregate live events into heatmap cells
  // This is a naive client-side bucket aggregation.
  // In reality, cognition-state-indexer would provide this pre-aggregated.
  const heatmapData = React.useMemo(() => {
    const data: Record<string, number[]> = {};
    rows.forEach(r => data[r] = new Array(cols).fill(0));
    
    events.forEach(evt => {
      // Very rough bucketing just for live UI reaction
      const domain = evt.metadata?.domain || 'System';
      if (data[domain]) {
        // Just pulse the most recent cell
        data[domain][11] += evt.confidence || 0.5;
      }
    });
    return data;
  }, [events]);

  return (
    <div className="flex flex-col h-full bg-bg-surface border border-border rounded-lg overflow-hidden">
      <div className="p-4 border-b border-border/50 bg-bg-base">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <Activity className="w-3 h-3" />
          Governance Heatmap (Live)
        </h2>
      </div>

      <div className="p-4 flex-1 overflow-x-auto">
        <div className="min-w-max">
          <div className="grid grid-cols-[100px_repeat(12,1fr)] gap-1 mb-1">
            <div /> {/* Empty corner */}
            {Array.from({ length: cols }).map((_, i) => (
              <div key={i} className="text-[9px] text-text-faint text-center">T-{12 - i}m</div>
            ))}
          </div>

          {rows.map((row) => (
            <div key={row} className="grid grid-cols-[100px_repeat(12,1fr)] gap-1 mb-1 items-center">
              <div className="text-[10px] text-text-muted truncate pr-2">{row}</div>
              {heatmapData[row].map((intensity, cIdx) => {
                let bg = 'bg-bg-elevated';
                if (intensity > 1.5) bg = 'bg-danger/40 border border-danger animate-pulse';
                else if (intensity > 0.8) bg = 'bg-amber/30 border border-amber/50';
                else if (intensity > 0) bg = 'bg-amber/10';

                return (
                  <div 
                    key={cIdx} 
                    className={`h-6 rounded-sm ${bg} transition-colors hover:border-border duration-500`}
                    title={`${row} intensity: ${intensity}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
