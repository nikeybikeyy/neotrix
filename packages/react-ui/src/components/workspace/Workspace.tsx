import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bot, Plus, Sparkles, Cpu, Plug, BarChart3, Settings,
  Activity, Clock, Zap, Terminal, ChevronLeft,
  ArrowLeft, CheckCircle2, X, ExternalLink, Wrench,
} from 'lucide-react';
import { GlassChat } from './GlassChat';
import { McpConnectButton } from './McpConnectButton';
import type { McpTool } from '@/types/neotrix';
import { getMcpTools } from '@/types/neotrix';
import { McpToolIcon } from '@/components/mcp-center/McpToolIcon';
import { useAgentStore } from '@/stores/agent-store';

interface WorkspaceProps {
  agentId?: string;
  onBack?: () => void;
  agents?: Agent[];
  setAgents?: React.Dispatch<React.SetStateAction<Agent[]>>;
}

const statusColors: Record<string, string> = {
  online: 'bg-emerald-400',
  idle: 'bg-amber-400',
  busy: 'bg-violet-400',
  offline: 'bg-zinc-600',
};

const statusLabels: Record<string, string> = {
  online: 'Active',
  idle: 'Idle',
  busy: 'Working',
  offline: 'Offline',
};

function StatusDot({ status }: { status: string }) {
  return (
    <span className="relative inline-flex">
      <span className={`w-2 h-2 rounded-full ${statusColors[status]} shadow-lg`} />
      {status === 'busy' && (
        <span className={`absolute inset-0 w-2 h-2 rounded-full ${statusColors[status]} animate-ping opacity-40`} />
      )}
    </span>
  );
}

function LiveActivity() {
  const { agents } = useAgentStore();
  const [current, setCurrent] = useState(0);

  const activities = agents.slice(0, 5).map(a => ({
    agent: a.name,
    action: a.tasksCompleted > 0 ? `${a.tasksCompleted} tasks completed` : 'Waiting for tasks',
    time: a.status === 'busy' ? 'working now' : `${a.successRate}% success rate`,
  }));

  useEffect(() => {
    if (activities.length === 0) return;
    const timer = setInterval(() => setCurrent(prev => (prev + 1) % activities.length), 3000);
    return () => clearInterval(timer);
  }, [activities.length]);

  if (activities.length === 0) return null;

  return (
    <div className="flex items-center gap-2 text-[10px] text-white/30 min-w-0">
      <Activity size={10} className="text-emerald-400 shrink-0" />
      <AnimatePresence mode="wait">
        <motion.span
          key={current}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.3 }}
          className="truncate"
        >
          <span className="text-white/50 font-medium">{activities[current]?.agent}</span>
          {' '}{activities[current]?.action}
          {' '}<span className="text-white/15">{activities[current]?.time}</span>
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function McpToolRow({ tool, onToggle }: { tool: McpTool; onToggle: (id: string) => void }) {
  return (
    <div className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border transition-all ${
      tool.status === 'connected'
        ? 'bg-violet-500/10 border-violet-500/25'
        : 'bg-white/[0.02] border-white/[0.04] hover:bg-white/[0.04]'
    }`}>
      <div className="w-5 h-5 shrink-0 flex items-center justify-center">
        <McpToolIcon toolId={tool.id} size={14} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-white/60 truncate font-medium">{tool.name}</p>
        <p className="text-[9px] text-white/30 truncate">{tool.description}</p>
      </div>
      <button
        onClick={() => onToggle(tool.id)}
        className={`text-[9px] font-medium px-2 py-1 rounded-md transition-all shrink-0 ${
          tool.status === 'connected'
            ? 'text-emerald-400/70 hover:text-emerald-400 bg-emerald-500/10'
            : 'text-white/30 hover:text-white/60 bg-white/5 hover:bg-white/10'
        }`}
      >
        {tool.status === 'connected' ? 'Connected' : 'Connect'}
      </button>
    </div>
  );
}

export function Workspace({ agentId, onBack }: WorkspaceProps) {
  const nav = useNavigate();
  const { agents, addAgent, toggleMcp, addMcpTool } = useAgentStore();

  const [selectedId, setSelectedId] = useState<string | null>(agentId || null);
  const [showMcpPanel, setShowMcpPanel] = useState(false);

  useEffect(() => {
    if (agentId) setSelectedId(agentId);
  }, [agentId]);

  const selected = agents.find(e => e.id === selectedId);

  const handleAgentCreated = (name: string) => {
    const newAgent = {
      id: `emp-${Date.now()}`,
      name,
      role: 'AI Employee',
      status: 'online' as const,
      model: 'Claude Sonnet Lite',
      tasksCompleted: 0,
      successRate: 100,
      avatar: name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
      mcpTools: [],
    };
    addAgent(newAgent);
    setSelectedId(newAgent.id);
  };

  const handleToggleMcp = (toolId: string) => {
    if (!selected) return;
    toggleMcp(selected.id, toolId);
  };

  const handleAddMcpTool = (toolId: string) => {
    if (!selected) return;
    const existing = selected.mcpTools.find(t => t.id === toolId);
    if (existing) return;
    const mcpTool = getMcpTools().find(t => t.id === toolId);
    if (!mcpTool) return;
    addMcpTool(selected.id, mcpTool);
  };

  const connectedTools = selected?.mcpTools.filter(t => t.status === 'connected') || [];
  const availableTools = getMcpTools().filter(t => !selected?.mcpTools.some(m => m.id === t.id));

  return (
    <div className="h-screen w-full bg-[#050505] text-white flex flex-col overflow-hidden">
      {/* ── Ambient effects ───────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[50vw] h-[50vw] bg-violet-500/4 rounded-full blur-[200px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[40vw] h-[40vw] bg-fuchsia-500/4 rounded-full blur-[150px]" />
      </div>

      {/* ── Top Bar ───────────────────────────────────────── */}
      <header className="relative z-20 flex items-center justify-between px-6 py-3 border-b border-white/5 shrink-0 bg-[#050505]/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="flex items-center gap-1.5 text-xs text-white/30 hover:text-white/60 mr-1">
              <ChevronLeft size={14} />
              Back
            </button>
          )}
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 via-fuchsia-500 to-violet-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <Bot size={18} className="text-white" />
          </div>
          <span className="text-base font-bold tracking-tight bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">Neotrix</span>
          <span className="text-xs text-white/10 mx-1.5">/</span>
          <span className="text-sm text-white/40">Workspace</span>
          {selected && (
            <>
              <span className="text-xs text-white/10 mx-0.5">/</span>
              <span className="text-sm text-violet-300/80 font-medium">{selected.name}</span>
            </>
          )}
          <div className="ml-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/5 border border-emerald-500/10">
            <Zap size={10} className="text-emerald-400" />
            <span className="text-[10px] text-emerald-400/70 font-medium">{agents.filter(e => e.status === 'online').length} active</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <McpConnectButton />
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-violet-500/20">
            U
          </div>
        </div>
      </header>

      {/* ── Main Layout ─────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden relative z-10">
        {/* ── Left: Employee Roster ─────────────────────────── */}
        <aside className="w-[240px] shrink-0 border-r border-white/5 flex flex-col bg-[#08090C]/80 backdrop-blur-sm">
          <div className="px-4 py-4 border-b border-white/5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold text-white/30 uppercase tracking-widest">Employees</h2>
              <span className="text-[10px] text-white/20 bg-white/5 px-2 py-0.5 rounded-full font-mono">{agents.length}</span>
            </div>
            <button
              onClick={() => nav('/agent-builder')}
              className="relative group w-full"
            >
              <div className="absolute -inset-[1px] bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity blur-sm" />
              <div className="relative flex items-center justify-center gap-2 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-medium text-white/50 hover:text-white transition-all">
                <Plus size={14} /> New Agent
              </div>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5 scroll-smooth">
            <AnimatePresence>
              {agents.map(emp => (
                <motion.button
                  layout
                  key={emp.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  onClick={() => { setSelectedId(emp.id); setShowMcpPanel(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left ${
                    selectedId === emp.id
                      ? 'bg-violet-500/10 border border-violet-500/25 shadow-lg shadow-violet-500/5'
                      : 'hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <div className="relative shrink-0">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-xs font-bold text-white">
                      {emp.avatar}
                    </div>
                    <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#08090C] ${statusColors[emp.status]}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white/90 truncate">{emp.name}</p>
                    <p className="text-[10px] text-white/40 truncate">{emp.role}</p>
                    {emp.mcpTools.filter(t => t.status === 'connected').length > 0 && (
                      <p className="text-[9px] text-violet-400/60 mt-0.5">
                        <Zap size={8} className="inline mr-0.5" />
                        {emp.mcpTools.filter(t => t.status === 'connected').length} MCP connected
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] font-medium text-white/30">{statusLabels[emp.status]}</p>
                    <p className="text-[9px] text-white/15">{emp.model}</p>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>

          {/* Bottom activity */}
          <div className="px-4 py-3 border-t border-white/5">
            <div className="flex items-center gap-2 text-[10px] text-white/20 mb-2">
              <Plug size={10} />
              MCP: {agents.reduce((sum, a) => sum + a.mcpTools.filter(t => t.status === 'connected').length, 0)} tool connections
            </div>
            <LiveActivity />
          </div>
        </aside>

        {/* ── Center: Glass Chat ───────────────────────────── */}
        <main className="flex-1 flex flex-col min-w-0 relative">
          <div className="px-6 py-3 border-b border-white/5 shrink-0 flex items-center justify-between bg-[#050505]/50 backdrop-blur-sm">
            <div className="flex items-center gap-2.5">
              {selected ? (
                <>
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-[9px] font-bold text-white shadow-lg shadow-violet-500/20">
                    {selected.avatar}
                  </div>
                  <span className="text-sm font-medium text-white/90">{selected.name}</span>
                  <StatusDot status={selected.status} />
                  <span className="text-[10px] text-white/30">{statusLabels[selected.status]}</span>
                  {connectedTools.length > 0 && (
                    <div className="flex items-center gap-1 ml-2 px-2 py-0.5 rounded-full bg-violet-500/10 border border-violet-500/20">
                      <Zap size={9} className="text-violet-400" />
                      <span className="text-[9px] text-violet-400/70">{connectedTools.length} MCP</span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="w-7 h-7 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                    <Sparkles size={13} className="text-violet-400" />
                  </div>
                  <span className="text-sm font-medium text-white/70">AI Assistant</span>
                </>
              )}
            </div>
            {selected && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowMcpPanel(!showMcpPanel)}
                  className={`text-[10px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                    showMcpPanel
                      ? 'bg-violet-500/10 text-violet-300'
                      : 'text-white/30 hover:text-white/60 hover:bg-white/5'
                  }`}
                >
                  <Wrench size={11} /> Tools
                </button>
                <button className="text-[10px] text-white/30 hover:text-white/60 flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-white/5 transition-all">
                  <Settings size={11} /> Configure
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-hidden">
            <GlassChat employee={selected} onAgentCreated={handleAgentCreated} />
          </div>
        </main>

        {/* ── Right: Agent Profile + MCP Panel ───────────────── */}
        {selected && (
          <AnimatePresence>
            <motion.aside
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="w-[320px] shrink-0 border-l border-white/5 bg-[#08090C]/80 backdrop-blur-sm overflow-y-auto"
            >
              {/* Agent Header */}
              <div className="px-5 py-5 border-b border-white/5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-violet-600 flex items-center justify-center text-base font-bold text-white shadow-lg shadow-violet-500/20">
                    {selected.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-white">{selected.name}</h3>
                    <p className="text-xs text-white/40">{selected.role}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <StatusDot status={selected.status} />
                      <span className="text-[10px] text-white/30">{statusLabels[selected.status]}</span>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="bg-white/5 rounded-lg p-3 border border-white/[0.04]">
                    <p className="text-[10px] text-white/30 uppercase tracking-wider flex items-center gap-1">
                      <BarChart3 size={10} /> Tasks
                    </p>
                    <p className="text-lg font-bold text-white mt-0.5 tabular-nums">{selected.tasksCompleted}</p>
                    <p className="text-[9px] text-white/20">completed</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3 border border-white/[0.04]">
                    <p className="text-[10px] text-white/30 uppercase tracking-wider flex items-center gap-1">
                      <Activity size={10} /> Success
                    </p>
                    <p className="text-lg font-bold text-emerald-400 mt-0.5 tabular-nums">{selected.successRate}%</p>
                    <div className="mt-1.5 w-full h-1 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400" style={{ width: `${selected.successRate}%` }} />
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-1.5">
                  {[
                    { icon: Cpu, label: 'Model', value: selected.model },
                    { icon: Clock, label: 'Uptime', value: '99.9%' },
                  ].map(item => (
                    <div key={item.label} className="flex items-center justify-between py-1">
                      <div className="flex items-center gap-2 text-xs text-white/40">
                        <item.icon size={11} />
                        {item.label}
                      </div>
                      <span className="text-xs text-white/70 font-medium">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* MCP Tools Section (Agent-specific) */}
              <div className="px-5 py-4 border-b border-white/5">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-[10px] font-semibold text-white/30 uppercase tracking-widest flex items-center gap-1.5">
                    <Plug size={10} /> MCP Tools
                  </h4>
                  <span className="text-[9px] text-white/20 bg-white/5 px-1.5 py-0.5 rounded-full">
                    {connectedTools.length} active
                  </span>
                </div>

                {/* Connected tools */}
                <div className="space-y-1.5 mb-3">
                  {selected.mcpTools.length === 0 && (
                    <p className="text-[10px] text-white/20 text-center py-4">
                      No MCP tools connected. Add tools to give your agent superpowers.
                    </p>
                  )}
                  {selected.mcpTools.map(tool => (
                    <McpToolRow key={tool.id} tool={tool} onToggle={handleToggleMcp} />
                  ))}
                </div>

                {/* Available tools to add */}
                {availableTools.length > 0 && (
                  <details className="group">
                    <summary className="flex items-center gap-1.5 text-[10px] text-violet-400/60 hover:text-violet-400 cursor-pointer py-1.5">
                      <Plus size={10} />
                      Add MCP Tool
                    </summary>
                    <div className="mt-2 space-y-1 max-h-[200px] overflow-y-auto pr-1">
                      {availableTools.map(tool => (
                        <button
                          key={tool.id}
                          onClick={() => handleAddMcpTool(tool.id)}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border border-white/[0.04] hover:bg-white/[0.04] text-left transition-all"
                        >
                        <div className="w-5 h-5 flex items-center justify-center shrink-0">
                          <McpToolIcon toolId={tool.id} size={12} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] text-white/50 truncate">{tool.name}</p>
                          <p className="text-[8px] text-white/20 truncate">{tool.description}</p>
                        </div>
                          <Plus size={10} className="text-white/20 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </details>
                )}
              </div>

              {/* Skills */}
              <div className="px-5 py-4 border-b border-white/5">
                <h4 className="text-[10px] font-semibold text-white/30 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <Cpu size={10} /> Skills
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { name: 'Code', color: 'border-violet-500/20 text-violet-400/70' },
                    { name: 'Web', color: 'border-emerald-500/20 text-emerald-400/70' },
                    { name: 'Data', color: 'border-amber-500/20 text-amber-400/70' },
                    { name: 'Email', color: 'border-fuchsia-500/20 text-fuchsia-400/70' },
                    { name: 'Slack', color: 'border-violet-500/20 text-violet-400/70' },
                  ].map(skill => (
                    <span
                      key={skill.name}
                      className={`text-[10px] px-2.5 py-1 rounded-full bg-white/[0.03] border ${skill.color}`}
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
                <p className="text-[9px] text-white/20 mt-2">
                  Powered by <span className="text-amber-400/60">same brain as Claude</span> with {connectedTools.length} MCP tools
                </p>
              </div>

              {/* Quick Actions */}
              <div className="px-5 py-4">
                <h4 className="text-[10px] font-semibold text-white/30 uppercase tracking-widest mb-3">
                  Quick Actions
                </h4>
                <div className="space-y-1.5">
                  {[
                    { icon: ExternalLink, label: 'View run history', desc: 'See all agent executions' },
                    { icon: BarChart3, label: 'Analytics dashboard', desc: 'Usage, cost, performance' },
                    { icon: Settings, label: 'Agent settings', desc: 'Model, skills, permissions' },
                  ].map(action => (
                    <button
                      key={action.label}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-all text-left"
                    >
                      <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                        <action.icon size={11} className="text-white/40" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-white/60 font-medium">{action.label}</p>
                        <p className="text-[9px] text-white/20">{action.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.aside>
          </AnimatePresence>
        )}
      </div>

      {/* ── Status Bar ──────────────────────────────────────── */}
      <footer className="relative z-10 flex items-center justify-between px-6 py-1.5 border-t border-white/5 bg-[#050505]/80 backdrop-blur-md">
        <LiveActivity />
        <div className="flex items-center gap-3 text-[9px] text-white/15">
          <span className="flex items-center gap-1"><Terminal size={9} /> v2.0</span>
          <span className="flex items-center gap-1"><Activity size={9} /> All systems nominal</span>
        </div>
      </footer>
    </div>
  );
}
