import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plug, Bot, Plus, Search, CheckCircle2,
  AlertCircle, Activity, Terminal, Wrench, X,
} from 'lucide-react';
import type { McpTool, Agent } from '@/types/neotrix';
import { getMcpTools, createMcpTool } from '@/types/neotrix';
import { useAgentStore } from '@/stores/agent-store';
import { McpToolIcon } from './McpToolIcon';

function McpCard({
  mcp,
  category,
  agent,
  index,
  onConnect,
}: {
  mcp: McpTool;
  category: 'connected' | 'attention' | 'recommended';
  agent?: string;
  index: number;
  onConnect: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const isCustom = !['facebook','higgsfield','hubspot','stripe','slack','gmail','notion','github','postgres','openai'].includes(mcp.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
      className={`relative group rounded-xl border ${
        category === 'connected'
          ? 'bg-emerald-500/[0.03] border-emerald-500/10'
          : category === 'attention'
          ? 'bg-amber-500/[0.03] border-amber-500/10'
          : 'bg-[#0B0C10]/40 border-white/[0.06]'
      } hover:border-white/[0.12] transition-colors`}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
            category === 'connected'
              ? 'bg-emerald-500/10 text-emerald-400'
              : category === 'attention'
              ? 'bg-amber-500/10 text-amber-400'
              : 'bg-white/5 text-white/30'
          }`}>
            <McpToolIcon toolId={mcp.id} size={18} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <p className="text-sm font-semibold text-white/80">{mcp.name}</p>
              {category === 'connected' && (
                <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400/70 font-medium">Live</span>
              )}
              {category === 'attention' && (
                <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400/70 font-medium">Needs setup</span>
              )}
              {category === 'recommended' && (
                <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-violet-500/10 text-violet-400/70 font-medium">Available</span>
              )}
              {isCustom && (
                <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400/70 font-medium">Custom</span>
              )}
            </div>
            <p className="text-[11px] text-white/40 line-clamp-1">{mcp.description}</p>
            {agent && (
              <p className="text-[10px] text-emerald-400/60 mt-1.5 flex items-center gap-1">
                <Bot size={10} /> Assigned to <span className="font-medium text-emerald-400/80">{agent}</span>
              </p>
            )}
          </div>
          <div className="shrink-0">
            {category === 'connected' ? (
              <button className="text-[10px] px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 transition-colors text-white/40 hover:text-white/70">
                Manage
              </button>
            ) : category === 'attention' ? (
              <button
                onClick={() => onConnect(mcp.id)}
                className="text-[10px] px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400/80 hover:bg-amber-500/20 transition-colors"
              >
                Reconnect
              </button>
            ) : (
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-[10px] px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400/80 hover:bg-violet-500/20 transition-colors"
              >
                Add to Agent
              </button>
            )}
          </div>
        </div>

        <AnimatePresence>
          {expanded && category === 'recommended' && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="pt-3 mt-3 border-t border-white/5">
                <p className="text-[10px] text-white/30 mb-2">Assign to agent:</p>
                <div className="flex flex-wrap gap-1.5">
                  {agents.map((agent) => (
                    <button
                      key={agent.id}
                      onClick={() => onConnect(mcp.id)}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-violet-500/10 border border-white/5 hover:border-violet-500/20 transition-all text-[10px] text-white/50 hover:text-violet-300"
                    >
                      <div className="w-4 h-4 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-[6px] font-bold text-white">
                        {agent.avatar}
                      </div>
                      {agent.name}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function McpCenter() {
  const navigate = useNavigate();
  const { agents } = useAgentStore();
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [connectedIds, setConnectedIds] = useState<Set<string>>(
    () => new Set(agents.flatMap(a => a.mcpTools.filter(t => t.status === 'connected').map(t => t.id)))
  );
  const [connectedAgents, setConnectedAgents] = useState<Record<string, string>>(
    () => Object.fromEntries(agents.flatMap(a => a.mcpTools.filter(t => t.status === 'connected').map(t => [t.id, a.name])))
  );
  const [toolList, setToolList] = useState<McpTool[]>(getMcpTools());

  const allTools = useMemo(() => {
    const seen = new Map<string, McpTool>();
    for (const t of toolList) seen.set(t.id, t);
    return Array.from(seen.values());
  }, [toolList]);

  const filtered = allTools.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.description.toLowerCase().includes(search.toLowerCase())
  );

  const connected = filtered.filter(m => connectedIds.has(m.id));
  const attention = filtered.filter(m => !connectedIds.has(m.id) && toolList.indexOf(m) < 6);
  const recommended = filtered.filter(m => !connectedIds.has(m.id) && toolList.indexOf(m) >= 6);

  const handleConnect = (id: string) => {
    setConnectedIds(prev => new Set(prev).add(id));
    setConnectedAgents(prev => ({ ...prev, [id]: 'Sales Pro' }));
  };

  const handleAddCustom = () => {
    if (!customName.trim()) return;
    const tool = createMcpTool(customName.trim(), customDesc.trim() || `${customName.trim()} integration`);
    setToolList([...getMcpTools(), tool]);
    setConnectedIds(prev => new Set(prev).add(tool.id));
    setConnectedAgents(prev => ({ ...prev, [tool.id]: 'Sales Pro' }));
    setCustomName('');
    setCustomDesc('');
    setShowAddModal(false);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[50vw] h-[50vw] bg-violet-500/4 rounded-full blur-[200px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[40vw] h-[40vw] bg-fuchsia-500/4 rounded-full blur-[150px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:48px_48px]" />
      </div>

      <div className="relative z-10 flex-1 overflow-y-auto">
        <header className="sticky top-0 z-20 flex items-center justify-between px-6 sm:px-10 py-4 border-b border-white/5 bg-[#050505]/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-1.5 rounded-lg hover:bg-white/5 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/30 hover:text-white/60">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-violet-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <Plug size={18} className="text-white" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">MCP Center</span>
              <p className="text-[9px] text-white/20 -mt-0.5">Manage tools &amp; services</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="relative group text-sm font-semibold"
          >
            <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-xl blur opacity-60 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-[#050505] text-white px-5 py-2 rounded-[10px] group-hover:bg-black transition-colors flex items-center gap-2">
              <Plus size={14} /> Add Custom Tool
            </div>
          </button>
        </header>

        <div className="max-w-[1200px] mx-auto px-6 sm:px-10 py-8 space-y-8">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
              <input
                type="text"
                placeholder="Search tools..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-[#0B0C10]/60 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white/70 placeholder:text-white/20 focus:outline-none focus:border-violet-500/30 transition-colors"
              />
            </div>
            <p className="text-[10px] text-white/20">{allTools.length} tools available</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {[
              { label: 'Connected', count: connected.length, icon: CheckCircle2, color: 'emerald', items: connected },
              { label: 'Needs Attention', count: attention.length, icon: AlertCircle, color: 'amber', items: attention },
              { label: 'Recommended', count: recommended.length, icon: Activity, color: 'violet', items: recommended },
            ].map((section) => (
              <div
                key={section.label}
                className={`bg-[#0B0C10]/60 backdrop-blur-sm border rounded-2xl p-5 ${
                  section.color === 'emerald' ? 'border-emerald-500/10' :
                  section.color === 'amber' ? 'border-amber-500/10' :
                  'border-violet-500/10'
                }`}
              >
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-sm font-semibold text-white/80 flex items-center gap-2">
                    <section.icon size={14} className={
                      section.color === 'emerald' ? 'text-emerald-400' :
                      section.color === 'amber' ? 'text-amber-400' :
                      'text-violet-400'
                    } />
                    {section.label}
                  </h3>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    section.color === 'emerald' ? 'bg-emerald-500/10 text-emerald-400/70' :
                    section.color === 'amber' ? 'bg-amber-500/10 text-amber-400/70' :
                    'bg-violet-500/10 text-violet-400/70'
                  }`}>
                    {section.count}
                  </span>
                </div>
                {section.items.length === 0 ? (
                  <p className="text-xs text-white/20 text-center py-8">No tools found</p>
                ) : (
                  <div className="space-y-2">
                    {section.items.map((mcp, i) => (
                      <McpCard
                        key={mcp.id}
                        mcp={mcp}
                        category={section.label === 'Connected' ? 'connected' : section.label === 'Needs Attention' ? 'attention' : 'recommended'}
                        agent={connectedAgents[mcp.id]}
                        index={i}
                        onConnect={handleConnect}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="bg-[#0B0C10]/60 backdrop-blur-sm border border-white/[0.06] rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white/80 mb-1 flex items-center gap-2">
              <Plug size={14} className="text-violet-400" /> All Available Tools
            </h3>
            <p className="text-[10px] text-white/30 mb-4">Every MCP tool on the Neotrix platform. Click to assign to an agent.</p>
            {allTools.length === 0 ? (
              <p className="text-xs text-white/20 text-center py-8">No tools yet. Add your first custom tool above.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {allTools.map((mcp, i) => {
                  const isConnected = connectedIds.has(mcp.id);
                  const isCustom = !['facebook','higgsfield','hubspot','stripe','slack','gmail','notion','github','postgres','openai'].includes(mcp.id);
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      key={mcp.id}
                      className={`flex items-center gap-3 px-3 py-3 rounded-xl border transition-all cursor-pointer ${
                        isConnected
                          ? 'bg-emerald-500/5 border-emerald-500/10 hover:bg-emerald-500/10'
                          : 'bg-white/[0.02] border-white/5 hover:bg-white/5'
                      }`}
                      onClick={() => { if (!isConnected) handleConnect(mcp.id); }}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        isConnected ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/5 text-white/30'
                      }`}>
                        <McpToolIcon toolId={mcp.id} size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-medium text-white/70">{mcp.name}</p>
                          {isCustom && <span className="text-[7px] px-1 py-0.5 rounded bg-amber-500/10 text-amber-400/70">custom</span>}
                        </div>
                        <p className="text-[9px] text-white/30 line-clamp-1">{mcp.description}</p>
                      </div>
                      <div className={`w-2 h-2 rounded-full shrink-0 ${
                        isConnected ? 'bg-emerald-400' : 'bg-zinc-600'
                      }`} />
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Custom Tool Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[#0B0C10] border border-white/10 rounded-2xl p-6 w-full max-w-md mx-4"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Wrench size={16} className="text-violet-400" />
                  <span className="text-sm font-semibold text-white">Add Custom MCP Tool</span>
                </div>
                <button onClick={() => setShowAddModal(false)} className="text-white/20 hover:text-white/50">
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-medium text-white/40 uppercase tracking-wider">Tool Name</label>
                  <input
                    type="text"
                    value={customName}
                    onChange={e => setCustomName(e.target.value)}
                    placeholder="e.g. Salesforce, Figma, Tableau..."
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-violet-500/40"
                    autoFocus
                    onKeyDown={e => e.key === 'Enter' && handleAddCustom()}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-medium text-white/40 uppercase tracking-wider">Description (optional)</label>
                  <input
                    type="text"
                    value={customDesc}
                    onChange={e => setCustomDesc(e.target.value)}
                    placeholder="What does this tool do?"
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-violet-500/40"
                    onKeyDown={e => e.key === 'Enter' && handleAddCustom()}
                  />
                </div>
                <div className="flex gap-2 justify-end pt-2">
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-xl border border-white/10 text-xs text-white/50 hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddCustom}
                    disabled={!customName.trim()}
                    className="relative group text-xs font-semibold"
                  >
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-xl blur opacity-60 group-hover:opacity-100 transition-opacity" />
                    <div className="relative bg-[#050505] text-white px-5 py-2 rounded-[10px] group-hover:bg-black transition-colors flex items-center gap-2">
                      <Plus size={12} /> Add Tool
                    </div>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="relative z-10 border-t border-white/5 py-4 px-6 sm:px-10 bg-[#050505]/80 backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-[9px] text-white/15">
            <Terminal size={9} /> Neotrix v2.0
          </div>
          <div className="flex items-center gap-4 text-[9px] text-white/15">
            <span>{connectedIds.size} of {allTools.length} tools connected</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
