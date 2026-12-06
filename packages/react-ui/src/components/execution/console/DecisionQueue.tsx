import React from 'react';
import { Clock, ShieldAlert, Check, X } from 'lucide-react';
import { useConsoleStream } from './realtime-console-stream';

export function DecisionQueue() {
  const { governanceEscalations } = useConsoleStream();

  return (
    <div className="flex flex-col h-full bg-bg-surface border border-border rounded-lg overflow-hidden">
      <div className="p-4 border-b border-border/50 bg-bg-base flex justify-between items-center">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-amber animate-pulse" />
          Decision Queue
        </h2>
        <span className="text-[10px] font-mono text-amber">{governanceEscalations.length} PENDING</span>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        {governanceEscalations.length === 0 ? (
          <div className="flex items-center justify-center h-full text-text-muted text-sm font-mono">
            No pending escalations.
          </div>
        ) : (
          governanceEscalations.map((esc, idx) => (
            <div key={esc.id || idx} className="bg-bg-base border border-amber/30 rounded-lg p-4 mb-4 last:mb-0">
              <div className="flex justify-between items-start mb-3">
                <div className="text-xs font-bold text-amber uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert className="w-3 h-3" />
                  Policy Escalation
                </div>
                <div className="text-[10px] font-mono text-text-muted flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Trace: {esc.traceId?.substring(0, 8) || 'N/A'}
                </div>
              </div>

              <p className="text-sm text-text-primary mb-4 leading-relaxed">
                {esc.summary}
              </p>

              {esc.metadata && esc.metadata.causalEvidence && (
                <div className="space-y-2 mb-4">
                  <div className="text-[10px] uppercase font-bold text-text-faint mb-1">Causal Evidence</div>
                  <div className="text-xs text-text-muted bg-bg-surface p-2 rounded border border-border/50">
                    <span className="text-amber">→</span> {esc.metadata.causalEvidence}
                  </div>
                </div>
              )}

              <div className="flex gap-2 mt-4">
                <button className="flex-1 flex items-center justify-center gap-2 bg-green/10 hover:bg-green/20 text-green border border-green/20 rounded py-2 text-xs font-bold transition-colors">
                  <Check className="w-3 h-3" /> Approve
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 bg-bg-surface hover:bg-bg-elevated text-text-primary border border-border rounded py-2 text-xs font-bold transition-colors">
                  <Clock className="w-3 h-3" /> Defer
                </button>
                <button className="flex items-center justify-center gap-2 bg-danger/10 hover:bg-danger/20 text-danger border border-danger/20 rounded px-3 py-2 text-xs font-bold transition-colors">
                  <X className="w-3 h-3" /> Reject
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
