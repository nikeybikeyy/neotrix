import React, { useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { AlignCenter, Settings2, AlertOctagon, TrendingUp } from 'lucide-react';

/**
 * semantic-calibration-matrix.tsx
 * Phase 18: Federated Semantic Calibration
 *
 * Visualizes the alignment/drift between the local region and remote regions
 * across different semantic planes (Trust, Risk, Severity).
 */

interface CalibrationLog {
  eventId: string;
  type: 'CALIBRATION' | 'DRIFT' | 'CONFLICT';
  summary: string;
  sourceRegion: string;
  confidence: number;
  timestamp: number;
}

export function SemanticCalibrationMatrix() {
  const { events } = useConsoleStream();

  const logs = useMemo(() => {
    const relevant = events.filter(e => 
       e.type === 'semantic_drift' || 
       e.type === 'semantic_conflict' ||
       (e.semanticLineage && e.semanticLineage.length > 0)
    );

    return relevant.map(e => ({
       eventId: e.id,
       type: e.type === 'semantic_drift' ? 'DRIFT' : e.type === 'semantic_conflict' ? 'CONFLICT' : 'CALIBRATION',
       summary: e.type === 'semantic_drift' ? e.summary : e.type === 'semantic_conflict' ? e.summary : (e.semanticLineage?.[0] || 'Calibrated'),
       sourceRegion: e.regionId || 'unknown',
       confidence: e.semanticConfidenceScore || e.confidence || 1.0,
       timestamp: e.timestamp || Date.now()
    })).reverse().slice(0, 10);
  }, [events]);

  return (
    <div className="bg-bg-surface border border-border rounded-lg overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-border/50 bg-bg-base flex items-center justify-between shrink-0">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <Settings2 className="w-3 h-3" />
          Semantic Calibration
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto min-h-[100px]">
        {logs.length === 0 ? (
          <div className="h-full flex items-center justify-center text-text-faint text-[10px] uppercase tracking-widest p-4 text-center">
            Semantic Alignment Nominal
          </div>
        ) : (
          <div className="divide-y divide-border/40">
            {logs.map((log) => (
              <div key={log.eventId} className="px-4 py-3 hover:bg-bg-elevated transition-colors">
                <div className="flex justify-between items-start mb-1 gap-2">
                  <div className="flex items-center gap-1.5">
                     {log.type === 'DRIFT' ? <TrendingUp className="w-3 h-3 text-amber-500" /> :
                      log.type === 'CONFLICT' ? <AlertOctagon className="w-3 h-3 text-red-500" /> :
                      <AlignCenter className="w-3 h-3 text-blue-400" />}
                     <span className={`font-mono text-[9px] font-bold uppercase truncate ${
                        log.type === 'DRIFT' ? 'text-amber-400' :
                        log.type === 'CONFLICT' ? 'text-red-400' : 'text-blue-300'
                     }`}>
                        {log.type}
                     </span>
                  </div>
                  <span className="font-mono text-[8px] text-text-muted shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <div className="text-[10px] text-text-primary mb-1">
                  {log.summary}
                </div>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-[9px] text-text-faint">
                    Src: <span className="font-mono text-orange-300">{log.sourceRegion}</span>
                  </span>
                  <span className="text-[9px] text-text-faint flex items-center gap-1">
                    Conf: <span className={`font-mono ${log.confidence < 0.7 ? 'text-amber-400' : 'text-green-400'}`}>{(log.confidence * 100).toFixed(0)}%</span>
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
