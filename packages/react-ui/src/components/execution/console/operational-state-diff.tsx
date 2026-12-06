import React from 'react';
import { History } from 'lucide-react';

export function OperationalStateDiff({ beforeState, afterState }: { beforeState: any, afterState: any }) {
  // Renders a visual diff of the cognitive state (e.g., trust gradient updates)
  return (
    <div className="p-4 bg-bg-surface border border-border rounded-lg font-mono text-xs">
      <div className="flex items-center gap-2 text-text-primary font-bold mb-4">
        <History className="w-4 h-4" />
        State Mutation Inspector
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="p-2 bg-danger/10 border border-danger/20 rounded">
          <div className="text-danger mb-1 font-bold">- PREVIOUS STATE</div>
          <pre className="text-text-muted">{JSON.stringify(beforeState, null, 2)}</pre>
        </div>
        <div className="p-2 bg-green/10 border border-green/20 rounded">
          <div className="text-green mb-1 font-bold">+ NEW STATE</div>
          <pre className="text-text-primary">{JSON.stringify(afterState, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}
