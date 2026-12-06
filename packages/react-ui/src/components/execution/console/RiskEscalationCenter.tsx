import React from 'react';
import { AlertOctagon, ShieldAlert } from 'lucide-react';
import { useConsoleStream } from './realtime-console-stream';

export function RiskEscalationCenter() {
  const { riskExposures } = useConsoleStream();

  return (
    <div className="flex flex-col h-full bg-bg-surface border border-border rounded-lg overflow-hidden">
      <div className="p-4 border-b border-border/50 bg-bg-base flex justify-between items-center">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <AlertOctagon className="w-3 h-3" />
          Risk Escalation Center
        </h2>
        <span className="text-[10px] font-mono text-text-muted">
          {riskExposures.length > 0 ? 'ACTIVE_RISKS' : 'NOMINAL'}
        </span>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        {riskExposures.length === 0 ? (
          <div className="flex items-center justify-center h-full text-text-muted text-sm font-mono">
            No active risk exposures.
          </div>
        ) : (
          riskExposures.map((risk, idx) => (
            <div key={risk.id || idx} className={`border rounded-lg p-3 relative overflow-hidden ${risk.severity === 'CRITICAL' ? 'border-danger/30 bg-danger/5' : 'border-border/60 bg-bg-base'}`}>
              {risk.severity === 'CRITICAL' && <div className="absolute left-0 top-0 bottom-0 w-1 bg-danger/50" />}
              <div className="flex justify-between items-start mb-2 pl-2">
                <div className={`text-[11px] font-bold flex items-center gap-2 ${risk.severity === 'CRITICAL' ? 'text-danger' : 'text-text-primary'}`}>
                  {risk.severity === 'CRITICAL' ? <AlertOctagon className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3 text-amber" />}
                  {risk.title || 'System Risk Detected'}
                </div>
                <span className="text-[10px] font-mono text-text-muted">Conf: {Math.round((risk.confidence || 0) * 100)}%</span>
              </div>
              <p className="text-xs text-text-muted mb-2 pl-2">
                {risk.summary}
              </p>
              <div className="text-[10px] text-text-faint flex justify-between pl-2">
                <span>{risk.traceId ? `Trace: ${risk.traceId.substring(0, 8)}` : 'Live Event'}</span>
                <span className={risk.severity === 'CRITICAL' ? 'text-danger font-bold uppercase' : 'text-amber'}>
                  {risk.recommendedAction || 'Review Recommended'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
