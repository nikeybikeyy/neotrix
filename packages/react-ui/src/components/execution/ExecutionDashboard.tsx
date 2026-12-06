import React, { useState } from 'react';
import { ConsoleLayout } from './console/ConsoleLayout';
import { MissionSidebar } from './console/MissionSidebar';
import { OperationalTimeline } from './console/OperationalTimeline';
import { IntelligenceLayer } from './console/IntelligenceLayer';
import { CognitiveTopologyMap } from './console/CognitiveTopologyMap';
import { ConsoleStreamProvider } from './console/realtime-console-stream';
import { authenticationSession } from '@/lib/authentication-session';
import { GitBranch, Activity } from 'lucide-react';

export function ExecutionDashboard() {
  const [activeView, setActiveView] = useState<'TIMELINE' | 'TOPOLOGY'>('TIMELINE');
  const workspaceId = authenticationSession.getProjectId();

  const mainView = (
    <div className="flex flex-col h-full relative">
      <div className="absolute top-6 right-8 z-10 flex bg-bg-surface/80 rounded-md border border-border p-1 backdrop-blur-sm">
        <button
          aria-label="Switch to timeline view"
          onClick={() => setActiveView('TIMELINE')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-sm text-xs font-medium transition-colors ${activeView === 'TIMELINE' ? 'bg-bg-elevated text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'}`}
        >
          <Activity className="w-3.5 h-3.5" />
          Timeline
        </button>
        <button
          aria-label="Switch to topology view"
          onClick={() => setActiveView('TOPOLOGY')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-sm text-xs font-medium transition-colors ${activeView === 'TOPOLOGY' ? 'bg-bg-elevated text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'}`}
        >
          <GitBranch className="w-3.5 h-3.5" />
          Topology
        </button>
      </div>

      {activeView === 'TIMELINE' ? <OperationalTimeline /> : <CognitiveTopologyMap />}
    </div>
  );

  return (
    <ConsoleStreamProvider workspaceId={workspaceId}>
      <ConsoleLayout
        sidebar={<MissionSidebar />}
        timeline={mainView}
        intelligence={<IntelligenceLayer />}
      />
    </ConsoleStreamProvider>
  );
}
