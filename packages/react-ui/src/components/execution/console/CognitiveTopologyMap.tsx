import React from 'react';
import { Network, Database, ShieldAlert, GitMerge, Settings, Lock } from 'lucide-react';

export function CognitiveTopologyMap() {
  return (
    <div className="flex flex-col h-full bg-bg-base border-r border-border">
      
      {/* Header */}
      <header className="shrink-0 px-8 py-6 border-b border-border/50 bg-bg-surface/30 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-normal tracking-tight text-text-primary mb-1">
            Cognitive Topology
          </h1>
          <p className="text-sm font-medium text-text-muted flex items-center gap-2">
            <Network className="w-4 h-4" />
            Structural Intelligence Visualization
          </p>
        </div>
        
        <div className="flex gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-text-faint">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span> Heuristic
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-text-faint">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span> Memory
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-text-faint">
            <span className="w-2 h-2 rounded-full bg-red-500"></span> Governance
          </div>
        </div>
      </header>

      {/* Map Canvas (Mocked) */}
      <div className="flex-1 overflow-auto p-8 relative">
        <div className="min-w-[800px] min-h-[600px] relative font-mono text-xs text-text-muted">
          
          {/* Node 1: Root Policy */}
          <div className="absolute top-[50px] left-[350px] flex flex-col items-center">
            <div className="w-12 h-12 rounded-full border-2 border-red-500/50 bg-bg-surface flex items-center justify-center text-red-400 mb-2 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="text-center font-bold tracking-wider">TIER 1 SAFETY</div>
            <div className="text-[10px] text-text-faint">Strict financial limits</div>
          </div>

          {/* Connection Lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none stroke-border/50" style={{ zIndex: 0 }}>
            <path d="M 374 120 L 250 250" fill="none" strokeDasharray="4 4" />
            <path d="M 374 120 L 500 250" fill="none" strokeDasharray="4 4" />
            <path d="M 500 320 L 500 450" fill="none" strokeWidth="2" stroke="rgba(59,130,246,0.3)" />
            <path d="M 250 320 L 250 450" fill="none" strokeWidth="2" stroke="rgba(245,158,11,0.3)" />
            <path d="M 250 520 L 374 620" fill="none" stroke="rgba(245,158,11,0.3)" />
            <path d="M 500 520 L 374 620" fill="none" stroke="rgba(59,130,246,0.3)" />
          </svg>

          {/* Node 2: Consolidated Heuristic */}
          <div className="absolute top-[250px] left-[440px] flex flex-col items-center" style={{ zIndex: 1 }}>
            <div className="w-12 h-12 rounded-lg border border-blue-500/50 bg-bg-surface flex items-center justify-center text-blue-400 mb-2">
              <GitMerge className="w-5 h-5" />
            </div>
            <div className="text-center font-bold">CONSOLIDATED HEURISTIC</div>
            <div className="text-[10px] text-text-faint">v2.1_stripe_recovery</div>
          </div>

          {/* Node 3: Memory Lineage */}
          <div className="absolute top-[250px] left-[190px] flex flex-col items-center" style={{ zIndex: 1 }}>
            <div className="w-12 h-12 rounded-lg border border-amber-500/50 bg-bg-surface flex items-center justify-center text-amber-400 mb-2">
              <Database className="w-5 h-5" />
            </div>
            <div className="text-center font-bold">MEMORY CLUSTER</div>
            <div className="text-[10px] text-text-faint">High-Significance (Anomaly)</div>
          </div>

          {/* Node 4: Autonomous Fatigue */}
          <div className="absolute top-[450px] left-[440px] flex flex-col items-center" style={{ zIndex: 1 }}>
            <div className="w-12 h-12 rounded-full border border-border bg-bg-surface flex items-center justify-center text-text-muted mb-2">
              <Lock className="w-5 h-5" />
            </div>
            <div className="text-center font-bold">FATIGUE DETECTION</div>
            <div className="text-[10px] text-text-faint">Status: STABLE</div>
          </div>

          {/* Node 5: Operational Priority */}
          <div className="absolute top-[450px] left-[190px] flex flex-col items-center" style={{ zIndex: 1 }}>
            <div className="w-12 h-12 rounded-full border border-border bg-bg-surface flex items-center justify-center text-text-muted mb-2">
              <Settings className="w-5 h-5" />
            </div>
            <div className="text-center font-bold">PRIORITY ENGINE</div>
            <div className="text-[10px] text-text-faint">Queue: P1_HIGH</div>
          </div>

          {/* Node 6: Strategic Output */}
          <div className="absolute top-[620px] left-[320px] flex flex-col items-center bg-bg-elevated/50 p-4 rounded-xl border border-border" style={{ zIndex: 1 }}>
            <div className="text-center font-bold text-text-primary mb-1 text-sm">STRATEGIC INSIGHT</div>
            <div className="text-[11px] text-text-muted max-w-[200px] text-center">
              "Approval latency increased 41% across finance operations during peak execution windows."
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
