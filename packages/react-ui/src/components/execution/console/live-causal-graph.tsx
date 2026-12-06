import React from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { Network } from 'lucide-react';

export function LiveCausalGraph() {
  const { causalGraphNodes } = useConsoleStream();

  return (
    <div className="flex flex-col h-full bg-bg-base border-r border-border">
      <header className="shrink-0 px-8 py-6 border-b border-border/50 bg-bg-surface/30">
        <h1 className="text-2xl font-normal tracking-tight text-text-primary mb-1">
          Live Causal Graph
        </h1>
        <p className="text-sm font-medium text-text-muted flex items-center gap-2">
          <Network className="w-4 h-4" />
          Realtime execution dependencies
        </p>
      </header>

      <div className="flex-1 overflow-auto p-8 relative">
        {causalGraphNodes.length === 0 ? (
          <div className="flex items-center justify-center h-full text-text-muted text-sm font-mono">
            Waiting for live execution events...
          </div>
        ) : (
          <div className="font-mono text-xs text-text-primary">
            {causalGraphNodes.map(node => (
              <div key={node.eventId} className="mb-2 p-2 border border-border/50 rounded bg-bg-surface">
                <span className="text-blue-400">[{node.type}]</span> {node.summary}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
