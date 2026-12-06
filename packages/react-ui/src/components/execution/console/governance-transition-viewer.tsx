import React from 'react';
import { ShieldCheck } from 'lucide-react';

export function GovernanceTransitionViewer({ eventId }: { eventId: string }) {
  // Represents a single policy execution path
  return (
    <div className="p-4 bg-bg-surface border border-border rounded-lg">
      <div className="flex items-center gap-2 text-text-primary font-bold mb-4">
        <ShieldCheck className="w-4 h-4 text-green" />
        Governance Traversal: {eventId}
      </div>

      <div className="flex flex-col gap-2 font-mono text-xs">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green" />
          <span className="text-text-muted">Tier 1 (Safety):</span>
          <span className="text-green">PASS</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green" />
          <span className="text-text-muted">Tier 2 (Org):</span>
          <span className="text-green">PASS</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber animate-pulse" />
          <span className="text-text-muted">Tier 3 (Strategic):</span>
          <span className="text-amber">ESCALATED</span>
        </div>
        <div className="mt-2 pl-4 border-l border-border/50 text-text-muted">
          Rule: "Financial operations &gt; $5,000 require manual override."
        </div>
      </div>
    </div>
  );
}
