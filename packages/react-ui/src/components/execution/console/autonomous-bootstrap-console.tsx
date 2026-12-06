import React from 'react';
import { Power, CheckCircle2, Activity } from 'lucide-react';
import { useConsoleStream } from './realtime-console-stream';

export function AutonomousBootstrapConsole() {
  const { connected } = useConsoleStream();

  return (
    <div className="bg-bg-surface border-y border-border overflow-hidden flex w-full relative z-20">
      <div className="w-full p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-1.5 rounded border ${connected ? 'bg-green/10 border-green/40' : 'bg-amber/10 border-amber/40'}`}>
            {connected
              ? <CheckCircle2 className="w-4 h-4 text-green" />
              : <Power className="w-4 h-4 text-amber" />
            }
          </div>
          <div>
            <p className="text-sm font-medium text-text-primary">
              {connected ? 'Stream Connected' : 'Stream Disconnected'}
            </p>
            <p className="text-xs text-text-muted mt-0.5">
              {connected ? 'Receiving real-time execution events' : 'Waiting for connection...'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <Activity className="w-3 h-3" />
          <span>{connected ? 'LIVE' : 'OFFLINE'}</span>
        </div>
      </div>
    </div>
  );
}
