import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Activity, 
  TerminalSquare, 
  BrainCircuit, 
  ShieldCheck, 
  History, 
  Database, 
  Server, 
  Settings,
  AlertOctagon,
  ListOrdered,
  GitBranch,
  Radio,
} from 'lucide-react';
import { OperationalCoherenceIndicator } from './operational-coherence-indicator';
import { SynchronizationStateOverlay } from './synchronization-state-overlay';

const NAV_ITEMS = [
  { id: 'operations', label: 'Operations', icon: Activity, path: '/console' },
  { id: 'decision-queue', label: 'Decision Queue', icon: ListOrdered, path: '/console/decisions' },
  { id: 'escalations', label: 'Risk Escalation', icon: AlertOctagon, path: '/console/escalations' },
  { id: 'missions', label: 'Missions', icon: TerminalSquare, path: '/console/missions' },
  { id: 'intelligence', label: 'Intelligence', icon: BrainCircuit, path: '/console/intelligence' },
  { id: 'governance', label: 'Governance', icon: ShieldCheck, path: '/console/governance' },
  { id: 'replay', label: 'Replay', icon: History, path: '/console/replay' },
  { id: 'fragments', label: 'Trace Fragments', icon: GitBranch, path: '/console/fragments' },
  { id: 'memory', label: 'Memory', icon: Database, path: '/console/memory' },
  { id: 'infrastructure', label: 'Infrastructure', icon: Server, path: '/console/infrastructure' },
];

export function MissionSidebar() {
  return (
    <div className="flex flex-col h-full bg-bg-surface py-6 px-4">
      <div className="mb-8 px-2">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-text-faint mb-1">
          NeoTrix OS
        </h2>
        <div className="text-sm font-medium text-text-primary">Command Core</div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150
              ${isActive 
                ? 'bg-bg-elevated text-text-primary border border-border shadow-sm' 
                : 'text-text-muted hover:text-text-primary hover:bg-bg-elevated/50 border border-transparent'}
            `}
          >
            <item.icon className="w-4 h-4 opacity-70" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Phase 15: Coherence + Sync state always visible at sidebar footer */}
      <div className="mt-4 pt-4 border-t border-border/50 space-y-2">
        <SynchronizationStateOverlay />
      </div>

      <div className="mt-auto pt-4 border-t border-border/50">
        <NavLink
          to="/console/settings"
          className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-text-muted hover:text-text-primary hover:bg-bg-elevated/50 transition-colors duration-150"
        >
          <Settings className="w-4 h-4 opacity-70" />
          Settings
        </NavLink>
      </div>
    </div>
  );
}

