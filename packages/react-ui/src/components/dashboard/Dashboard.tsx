import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bot, Plus, Sparkles, Plug, BarChart3,
  Activity, Zap, Terminal, ChevronRight,
  Users,
} from 'lucide-react';
import { useAgentStore } from '@/stores/agent-store';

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

function AgentCard({ agent, index, onClick }: { agent: Agent; index: number; onClick: () => void }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3, scale: 1.01 }}
      onClick={onClick}
      className="relative group text-left w-full"
    >
      <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-white/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      <div className="relative bg-[#0B0C10]/60 backdrop-blur-sm border border-white/[0.06] rounded-2xl p-5">
        <div className="flex items-start gap-3 mb-3">
          <div className="relative shrink-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-sm font-bold text-white">
              {agent.avatar}
            </div>
            <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#0B0C10] ${statusColors[agent.status]}`} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white/90 truncate">{agent.name}</p>
            <p className="text-[10px] text-white/40 truncate">{agent.role}</p>
          </div>
          <div className="shrink-0">
            <div className={`text-[9px] font-medium px-2 py-0.5 rounded-full ${
              agent.status === 'online' ? 'bg-emerald-500/10 text-emerald-400/70' :
              agent.status === 'busy' ? 'bg-violet-500/10 text-violet-400/70' :
              agent.status === 'idle' ? 'bg-amber-500/10 text-amber-400/70' :
              'bg-white/5 text-white/30'
            }`}>
              {statusLabels[agent.status]}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 py-2 border-t border-white/[0.04]">
          <div>
            <p className="text-base font-bold text-white tabular-nums">{agent.tasksCompleted}</p>
            <p className="text-[9px] text-white/30">tasks</p>
          </div>
          <div>
            <p className="text-base font-bold text-emerald-400 tabular-nums">{agent.successRate}%</p>
            <p className="text-[9px] text-white/30">success</p>
          </div>
          <div className="ml-auto">
            <div className="w-full h-1 rounded-full bg-white/5 w-12">
              <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" style={{ width: `${agent.successRate}%` }} />
            </div>
            <p className="text-[8px] text-white/15 mt-1">{agent.model}</p>
          </div>
        </div>

        <div className="mt-2 flex items-center gap-1 text-[9px] text-white/20 group-hover:text-violet-400/60 transition-colors">
          <Sparkles size={9} />
          Open workspace <ChevronRight size={9} />
        </div>
      </div>
    </motion.button>
  );
}

export function Dashboard() {
  const navigate = useNavigate();
  const { agents } = useAgentStore();
  const activeCount = agents.filter(a => a.status === 'online' || a.status === 'busy').length;

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col">
      {/* ── Ambient effects ───────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[50vw] h-[50vw] bg-violet-500/4 rounded-full blur-[200px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[40vw] h-[40vw] bg-fuchsia-500/4 rounded-full blur-[150px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:48px_48px]" />
      </div>

      <div className="relative z-10 flex-1 overflow-y-auto">
        {/* ── Top Bar ─────────────────────────────────────── */}
        <header className="sticky top-0 z-20 flex items-center justify-between px-6 sm:px-10 py-4 border-b border-white/5 bg-[#050505]/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-violet-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <Bot size={20} className="text-white" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">Neotrix</span>
              <p className="text-[9px] text-white/20 -mt-0.5">AI Workforce OS</p>
            </div>
            <div className="ml-6 flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/5 border border-emerald-500/10">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-[10px] text-emerald-400/70 font-medium">{activeCount} active</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="text-xs text-white/30 hover:text-white/60 transition-colors px-3 py-1.5">
              Docs
            </button>
            <button
              onClick={() => navigate('/agent-builder')}
              className="relative group text-sm font-semibold"
            >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-xl blur opacity-60 group-hover:opacity-100 transition-opacity" />
              <div className="relative bg-[#050505] text-white px-5 py-2 rounded-[10px] group-hover:bg-black transition-colors flex items-center gap-2">
                <Plus size={14} /> Hire AI Employee
              </div>
            </button>
          </div>
        </header>

        {/* ── Mission Control Content ─────────────────────── */}
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10 py-8 space-y-10">

          {/* Overview Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: Users, label: 'AI Employees', value: agents.length.toString(), change: '+2 this week' },
              { icon: Activity, label: 'Tasks Completed', value: agents.reduce((s, a) => s + a.tasksCompleted, 0).toLocaleString(), change: '+12 today' },
              { icon: Plug, label: 'MCP Connections', value: '8', change: '3 need attention' },
              { icon: BarChart3, label: 'Avg Success Rate', value: `${Math.round(agents.reduce((s, a) => s + a.successRate, 0) / agents.length)}%`, change: '+2.4%' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="bg-[#0B0C10]/60 backdrop-blur-sm border border-white/[0.06] rounded-xl p-4"
              >
                <div className="flex items-center gap-2 text-white/30 mb-2">
                  <stat.icon size={14} />
                  <span className="text-[10px] font-medium uppercase tracking-wider">{stat.label}</span>
                </div>
                <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
                <p className="text-[10px] text-emerald-400/60 mt-0.5">{stat.change}</p>
              </motion.div>
            ))}
          </div>

          {/* ── AI Employees Section ────────────────────────── */}
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-white/90">AI Employees</h2>
                <p className="text-xs text-white/40 mt-0.5">Your AI workforce. Click any employee to open their workspace.</p>
              </div>
              <button
                onClick={() => navigate('/agent-builder')}
                className="relative group text-sm"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500/30 to-fuchsia-500/30 rounded-xl blur-sm" />
                <div className="relative flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 hover:bg-white/5 transition-colors">
                  <Plus size={13} /> New Employee
                </div>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <AnimatePresence>
                {agents.map((agent, i) => (
                  <AgentCard key={agent.id} agent={agent} index={i} onClick={() => navigate(`/workspace/${agent.id}`)} />
                ))}
              </AnimatePresence>

              {/* Create new card */}
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: agents.length * 0.06 }}
                onClick={() => navigate('/agent-builder')}
                className="border-2 border-dashed border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[180px] hover:border-violet-500/30 hover:bg-violet-500/5 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-3 group-hover:bg-violet-500/10 transition-colors">
                  <Plus size={22} className="text-white/30 group-hover:text-violet-400 transition-colors" />
                </div>
                <p className="text-sm font-medium text-white/30 group-hover:text-white/60 transition-colors">Hire AI Employee</p>
                <p className="text-[10px] text-white/20 mt-1">Describe what you need</p>
              </motion.button>
            </div>
          </div>

          {/* ── Activity & MCP Status ────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activity */}
            <div className="bg-[#0B0C10]/60 backdrop-blur-sm border border-white/[0.06] rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-white/80 flex items-center gap-2">
                  <Activity size={14} className="text-violet-400" /> Recent Activity
                </h3>
                <span className="text-[9px] text-white/20">Live</span>
              </div>
              <div className="space-y-3">
                {[
                  { agent: 'Sales Pro', action: 'Scored 12 new leads from HubSpot', time: '2m ago', type: 'success' },
                  { agent: 'Data Analyst', action: 'Generated Q2 revenue report', time: '5m ago', type: 'success' },
                  { agent: 'Support Bot', action: 'Resolved 4 support tickets', time: '12m ago', type: 'success' },
                  { agent: 'Sales Pro', action: 'Sent 45 follow-up emails', time: '18m ago', type: 'success' },
                  { agent: 'HR Assistant', action: 'Offboarding checklist started', time: '25m ago', type: 'warning' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 text-xs">
                    <div className={`mt-0.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                      item.type === 'success' ? 'bg-emerald-400' : 'bg-amber-400'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <span className="text-white/60 font-medium">{item.agent}</span>
                      <span className="text-white/40"> {item.action}</span>
                    </div>
                    <span className="text-[9px] text-white/20 shrink-0">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* MCP Status */}
            <div className="bg-[#0B0C10]/60 backdrop-blur-sm border border-white/[0.06] rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-white/80 flex items-center gap-2">
                  <Plug size={14} className="text-violet-400" /> MCP Status
                </h3>
                <button onClick={() => navigate('/mcp-center')} className="text-[9px] text-violet-400/60 hover:text-violet-400">Manage</button>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] text-white/30 font-medium uppercase tracking-wider mb-2">Connected</p>
                {[
                  { name: 'HubSpot CRM', agent: 'Sales Pro', status: 'connected' as const },
                  { name: 'Gmail', agent: 'Sales Pro', status: 'connected' as const },
                  { name: 'Slack', agent: 'Support Bot', status: 'connected' as const },
                ].map((mcp, i) => (
                  <div key={i} className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span className="text-xs text-white/60 flex-1">{mcp.name}</span>
                    <span className="text-[9px] text-white/30">{mcp.agent}</span>
                    <span className="text-[9px] text-emerald-400/60">Live</span>
                  </div>
                ))}
                <p className="text-[10px] text-white/30 font-medium uppercase tracking-wider mt-3 mb-2">Needs Attention</p>
                {[
                  { name: 'Facebook Ads', agent: '—', status: 'missing' as const },
                  { name: 'Stripe', agent: '—', status: 'missing' as const },
                ].map((mcp, i) => (
                  <div key={i} className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-amber-500/5 border border-amber-500/10">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span className="text-xs text-white/60 flex-1">{mcp.name}</span>
                    <span className="text-[9px] text-amber-400/60">Connect</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Quick Actions ─────────────────────────────────── */}
          <div className="bg-[#0B0C10]/60 backdrop-blur-sm border border-white/[0.06] rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white/80 mb-4 flex items-center gap-2">
              <Zap size={14} className="text-violet-400" /> Quick Actions
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon: Plus, label: 'Hire Employee', desc: 'Build a new AI agent', action: () => navigate('/agent-builder') },
                { icon: Plug, label: 'Connect MCP', desc: 'Add tools & services', action: () => navigate('/mcp-center') },
                { icon: Users, label: 'Create Team', desc: 'Group agents together' },
                { icon: BarChart3, label: 'View Analytics', desc: 'Usage & performance' },
              ].map((action, i) => (
                <button
                  key={action.label}
                  onClick={() => action.action?.()}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border border-white/[0.04] hover:bg-white/[0.03] transition-all text-left"
                >
                  <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                    <action.icon size={15} className="text-white/40" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-white/70">{action.label}</p>
                    <p className="text-[9px] text-white/30">{action.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Footer ─────────────────────────────────────────── */}
      <footer className="relative z-10 border-t border-white/5 py-4 px-6 sm:px-10 bg-[#050505]/80 backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-[9px] text-white/15">
            <Terminal size={9} /> Neotrix v2.0
          </div>
          <div className="flex items-center gap-4 text-[9px] text-white/15">
            <span>Powered by Claude · Free models · BYOK for premium</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
