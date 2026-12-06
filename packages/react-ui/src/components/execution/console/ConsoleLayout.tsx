import React from 'react';

interface ConsoleLayoutProps {
  sidebar: React.ReactNode;
  timeline: React.ReactNode; // Can now be LiveCausalGraph
  intelligence: React.ReactNode;
  bottomPanel?: React.ReactNode;
}

/**
 * Executive Operations Console Layout -> Decision Orchestration Layer
 * 
 * Architecture:
 * - Left: Minimal operational navigation (MissionSidebar)
 * - Top-Center: Live Causal Graph & Decision Queue (Fluid)
 * - Top-Right: Risk Escalation & Thermal Monitor (IntelligenceLayer)
 * - Bottom: Governance Heatmap & Provider Stability
 */
export function ConsoleLayout({ sidebar, timeline, intelligence, bottomPanel }: ConsoleLayoutProps) {
  return (
    <div className="flex h-[calc(100vh-64px)] w-full bg-bg-base text-text-primary overflow-hidden font-sans">
      
      {/* ── Left: Mission Sidebar (240px) ── */}
      <aside className="w-[240px] shrink-0 border-r border-border bg-bg-surface flex flex-col z-20 shadow-xl">
        {sidebar}
      </aside>

      {/* ── Main Content Area ── */}
      <div className="flex-1 flex flex-col min-w-0 bg-bg-base overflow-hidden">
        
        {/* ── Top: Center (LiveCausalGraph) + Right (Intelligence) ── */}
        <div className="flex-1 flex min-h-0">
          <main className="flex-1 flex flex-col min-w-0 relative overflow-hidden bg-bg-base">
            {timeline}
          </main>
          
          <aside className="w-[340px] shrink-0 border-l border-border bg-bg-base flex flex-col overflow-y-auto scrollbar-none shadow-[-10px_0_20px_rgba(0,0,0,0.1)] z-10">
            {intelligence}
          </aside>
        </div>

        {/* ── Bottom: Governance & Stability (Optional) ── */}
        {bottomPanel && (
          <div className="h-[280px] shrink-0 border-t border-border bg-bg-base flex z-10 shadow-[0_-10px_20px_rgba(0,0,0,0.1)]">
            {bottomPanel}
          </div>
        )}
      </div>

    </div>
  );
}
