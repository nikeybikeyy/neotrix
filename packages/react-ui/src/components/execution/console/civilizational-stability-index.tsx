import React from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { Fingerprint, Clock } from 'lucide-react';

export function CivilizationalStabilityIndex() {
  const { connected } = useConsoleStream();

  return (
    <div className="bg-bg-surface border-y border-border overflow-hidden flex flex-col w-full relative z-20">
      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-bg-elevated rounded border border-border">
            <Fingerprint className="w-4 h-4 text-text-muted" />
          </div>
          <div>
            <h3 className="text-[11px] font-black uppercase tracking-widest text-text-muted">
              Civilizational Stability
            </h3>
            <p className="text-xs text-text-faint mt-0.5">
              {connected ? 'Monitoring...' : 'No connection'}
            </p>
          </div>
        </div>
        <Clock className="w-3 h-3 text-text-faint" />
      </div>
    </div>
  );
}
