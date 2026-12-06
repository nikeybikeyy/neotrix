// src/features/agents/AgentBuilderConfig.tsx
// Right pane of the Super Agent Builder — the live configuration control panel.
// Every field fires PATCH /api/v1/neotrix/agents/:id via patchAgent().
// Skills toggles also affect execution: agent.skills[] is read by buildOpenRouterTools()
// on every chat/run invocation — DB persistence is the execution contract.

import React, { useState } from 'react';
import {
  ChevronDown, ChevronRight, CheckCircle2, Loader2, AlertCircle, Sparkles,
  Cpu, FileText, ToggleLeft, Layers, User, Sliders, Plug, ShieldAlert, Activity, Clock, XCircle
} from 'lucide-react';
import { NeotrixAgent, SaveStatus } from './use-agent-builder';
import { AgentConfigPatch } from './agent-tool-protocol';
import { AGENT_SKILLS, SKILL_CATEGORIES, AgentSkill } from './agent-skills-registry';
import { MODEL_REGISTRY } from '@neotrix/shared';
import { api } from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { hashAgentConfig, agentCanvasBridge } from './agent-canvas-bridge';

// ─── Save Indicator ────────────────────────────────────────────────────────

function SaveIndicator({ status }: { status: SaveStatus }) {
  if (status === 'idle') return null;
  return (
    <div className="flex items-center gap-1.5">
      {status === 'saving' && (
        <>
          <Loader2 size={11} className="animate-spin text-zinc-400" />
          <span className="text-[10px] text-zinc-400">Saving...</span>
        </>
      )}
      {status === 'saved' && (
        <>
          <CheckCircle2 size={11} className="text-emerald-400" />
          <span className="text-[10px] text-emerald-400">Saved</span>
        </>
      )}
      {status === 'error' && (
        <>
          <AlertCircle size={11} className="text-red-400" />
          <span className="text-[10px] text-red-400">Save failed</span>
        </>
      )}
    </div>
  );
}

// ─── DAG Health Panel ──────────────────────────────────────────────────────

function DagHealthPanel({ agent }: { agent: NeotrixAgent }) {
  const queryClient = useQueryClient();
  const currentHash = hashAgentConfig(agent);
  const isHashSynced = agent.compiledFlowHash === currentHash;

  const { isPending, mutate: forceCompile } = useMutation({
    mutationFn: async () => {
      const resp = await api.post<{ compiledFlowVersionId: string; compiledFlowHash: string }>(
        `/v1/neotrix/agents/${agent.id}/compile`
      );
      return resp;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['agent-builder', agent.id], (old: any) => ({
        ...old,
        compiledFlowVersionId: data.compiledFlowVersionId,
        compiledFlowHash: data.compiledFlowHash
      }));
    }
  });

  const { nodes, edges } = agentCanvasBridge.agentToNodes(agent);

  return (
    <div className="space-y-4">
      {/* Status Banner */}
      <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${
        isHashSynced 
          ? 'bg-emerald-900/10 border-emerald-500/20' 
          : 'bg-amber-900/10 border-amber-500/20'
      }`}>
        {isHashSynced ? (
          <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
        ) : (
          <AlertCircle size={18} className="text-amber-400 shrink-0" />
        )}
        <div className="flex-1">
          <p className={`text-sm font-semibold ${isHashSynced ? 'text-emerald-400' : 'text-amber-400'}`}>
            {isHashSynced ? 'Live Sync ✓' : 'Local Changes Detected'}
          </p>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            {isHashSynced 
              ? 'Agent configuration matches compiled execution DAG.' 
              : 'Canvas projection differs from active execution engine.'}
          </p>
        </div>
        {!isHashSynced && (
          <button
            onClick={() => forceCompile()}
            disabled={isPending}
            className="shrink-0 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold px-3 py-1.5 rounded-md border border-zinc-700 transition-colors flex items-center gap-2"
          >
            {isPending ? <Loader2 size={12} className="animate-spin" /> : 'Recompile Now'}
          </button>
        )}
      </div>

      {/* Snapshot Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-3">
          <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold mb-1">Fingerprint</p>
          <p className="text-sm font-mono text-zinc-300">
            {currentHash.substring(0, 8)} 
            <span className="text-zinc-600">/</span> 
            {agent.compiledFlowHash?.substring(0, 8) || 'none'}
          </p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-3">
          <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold mb-1">Graph Shape</p>
          <p className="text-sm text-zinc-300 font-medium">{nodes.length} Nodes &middot; {edges.length} Edges</p>
        </div>
      </div>
    </div>
  );
}

// ─── Accordion Section ─────────────────────────────────────────────────────

function Section({
  icon: Icon,
  title,
  defaultOpen = false,
  children,
}: {
  icon: React.ElementType;
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-zinc-800 last:border-0">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-zinc-800/40 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <Icon size={14} className="text-zinc-400" />
          <span className="text-sm font-medium text-zinc-200">{title}</span>
        </div>
        {open
          ? <ChevronDown size={14} className="text-zinc-500" />
          : <ChevronRight size={14} className="text-zinc-500" />}
      </button>
      {open && <div className="px-5 pb-5 space-y-3">{children}</div>}
    </div>
  );
}

// ─── Field Components ──────────────────────────────────────────────────────

function ConfigInput({
  label,
  value,
  placeholder,
  onChange,
  onBlur,
  onKeyDown,
}: {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">{label}</label>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100
                   placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500/60 transition-colors"
      />
    </div>
  );
}

function ConfigTextarea({
  label,
  value,
  placeholder,
  onChange,
  onBlur,
  rows = 4,
}: {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  rows?: number;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">{label}</label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        rows={rows}
        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100
                   placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500/60 transition-colors
                   resize-none scrollbar-thin scrollbar-thumb-zinc-700"
      />
    </div>
  );
}

// ─── Skills Panel ──────────────────────────────────────────────────────────

function SkillsPanel({
  activeSkills,
  onToggle,
}: {
  activeSkills: string[];
  onToggle: (slug: string, active: boolean) => void;
}) {
  const [activeCategory, setActiveCategory] = useState<string>('communication');

  const skillsInCategory = AGENT_SKILLS.filter(s => s.category === activeCategory);

  return (
    <div className="space-y-3">
      {/* Category tabs */}
      <div className="flex flex-wrap gap-1.5">
        {SKILL_CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium capitalize transition-all ${
              activeCategory === cat
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'bg-zinc-800 text-zinc-400 border border-zinc-700 hover:border-zinc-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Skill toggles */}
      <div className="space-y-1.5">
        {skillsInCategory.map((skill: AgentSkill) => {
          const isActive = activeSkills.includes(skill.slug);
          const Icon = skill.icon;
          return (
            <button
              key={skill.slug}
              onClick={() => onToggle(skill.slug, !isActive)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all text-left ${
                isActive
                  ? 'bg-cyan-900/20 border-cyan-500/40 hover:bg-cyan-900/30'
                  : 'bg-zinc-900 border-zinc-700 hover:border-zinc-600'
              }`}
            >
              <Icon size={15} className={isActive ? 'text-cyan-400' : 'text-zinc-500'} />
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${isActive ? 'text-cyan-200' : 'text-zinc-300'}`}>
                  {skill.displayName}
                </p>
                <p className="text-[11px] text-zinc-500 truncate">{skill.description}</p>
              </div>
              <div className={`w-8 h-4 rounded-full transition-all flex items-center px-0.5 ${
                isActive ? 'bg-cyan-500 justify-end' : 'bg-zinc-700 justify-start'
              }`}>
                <div className="w-3 h-3 rounded-full bg-white shadow" />
              </div>
            </button>
          );
        })}
      </div>

      {activeSkills.length > 0 && (
        <p className="text-[11px] text-zinc-500 text-center">
          {activeSkills.length} skill{activeSkills.length !== 1 ? 's' : ''} active — affects tool availability at runtime
        </p>
      )}
    </div>
  );
}

// ─── Access Rules Panel (Phase 13.5 projection) ────────────────────────────

function AccessRulesPanel() {
  return (
    <div className="space-y-3">
      <div className="p-3 bg-zinc-900 border border-zinc-700 rounded-lg transition-colors border-cyan-500/20">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-zinc-200">Public Workspace Context</span>
            <span className="text-[11px] text-zinc-500 mt-0.5">Agent utilizes un-siloed workspace knowledge</span>
          </div>
          <ToggleLeft size={24} className="text-cyan-400 rotate-180 drop-shadow-[0_0_8px_rgba(0,229,204,0.4)]" />
        </div>
      </div>
      <div className="p-3 bg-zinc-900/50 border border-zinc-800 rounded-lg opacity-60 grayscale hover:grayscale-0 transition-all">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-zinc-400">Strict Private Execution Boundaries</span>
            <span className="text-[11px] text-zinc-500 mt-0.5">Opt-in explicit access for DMs & personal files</span>
          </div>
          <ToggleLeft size={24} className="text-zinc-600" />
        </div>
      </div>
    </div>
  );
}

// ─── Execution Feed Panel (Phase 13.4 projection) ──────────────────────────

function ExecutionFeedPanel({ agentId }: { agentId: string }) {
  const { data: runs, isLoading } = useQuery({
    queryKey: ['agent-runs-live', agentId],
    queryFn: async () => {
      const res = await fetch(`/api/v1/neotrix/agents/${agentId}/runs?limit=20`)
      if (!res.ok) return []
      const body = await res.json()
      return body.data || []
    }
  });

  return (
    <div className="space-y-2">
      {isLoading ? (
        <div className="py-6 flex justify-center">
          <Loader2 className="animate-spin text-zinc-600" size={16} />
        </div>
      ) : (!runs || runs.length === 0) ? (
        <div className="py-6 text-center border border-dashed border-zinc-800 rounded-lg bg-zinc-900/20">
          <Activity size={24} className="text-zinc-600 mx-auto mb-2 opacity-50" />
          <p className="text-xs font-semibold text-zinc-400">Awaiting Telemetry</p>
          <p className="text-[10px] text-zinc-500 mt-1 max-w-[200px] mx-auto">
            Real-time tool calls, success states, and timestamps will stream here during execution.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Telemetry rows map sequentially once backend provides run data */}
        </div>
      )}
    </div>
  );
}

// ─── Model Selector (Custom Dropdown) ─────────────────────────────────────

function ModelSelector({ model, onChange }: { model: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const currentModel = Object.values(MODEL_REGISTRY).find(m => m.id === model);
  const freeModels = Object.values(MODEL_REGISTRY).filter(m => m.isFree).sort((a, b) => a.priority - b.priority);
  const premiumModels = Object.values(MODEL_REGISTRY).filter(m => !m.isFree).sort((a, b) => a.priority - b.priority);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-left flex items-center gap-2 hover:border-zinc-600 transition-colors"
      >
        {model === 'auto' ? (
          <>
            <Sparkles size={14} className="text-amber-400 shrink-0" />
            <span className="text-amber-300 font-medium flex-1">Smart Routing (Auto)</span>
            <span className="text-[10px] text-zinc-500">Best model per task</span>
          </>
        ) : currentModel ? (
          <>
            <div className={`w-2 h-2 rounded-full shrink-0 ${currentModel.isFree ? 'bg-emerald-400' : 'bg-violet-400'}`} />
            <span className="text-zinc-100 flex-1 truncate">{currentModel.name}</span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
              currentModel.isFree ? 'bg-emerald-500/20 text-emerald-300' : 'bg-violet-500/20 text-violet-300'
            }`}>
              {currentModel.isFree ? 'FREE' : 'PRO'}
            </span>
          </>
        ) : (
          <span className="text-zinc-500">Select a model...</span>
        )}
        <ChevronDown size={14} className="text-zinc-500 shrink-0" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute z-20 top-full mt-1 left-0 right-0 bg-zinc-900 border border-zinc-700 rounded-lg shadow-2xl overflow-hidden max-h-72 overflow-y-auto">
            <button
              onClick={() => { onChange('auto'); setOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-zinc-800 transition-colors ${
                model === 'auto' ? 'bg-amber-900/20' : ''
              }`}
            >
              <Sparkles size={14} className="text-amber-400 shrink-0" />
              <span className="font-medium text-amber-300">Smart Routing (Auto)</span>
              <span className="text-[10px] text-zinc-500 ml-auto">Best model per task</span>
            </button>
            <div className="border-t border-zinc-700/50" />
            <div className="px-3 py-1.5 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5 bg-zinc-950/50">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Free Models — $0
            </div>
            {freeModels.map(m => (
              <button
                key={m.id}
                onClick={() => { onChange(m.id); setOpen(false); }}
                className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-zinc-800 transition-colors ${
                  model === m.id ? 'bg-zinc-800' : ''
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-zinc-100">{m.name}</span>
                  <span className="text-[10px] text-zinc-500 ml-2">{m.contextLength?.toLocaleString()} ctx</span>
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 shrink-0">FREE</span>
              </button>
            ))}
            <div className="border-t border-zinc-700/50" />
            <div className="px-3 py-1.5 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5 bg-zinc-950/50">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
              Premium Models
            </div>
            {premiumModels.map(m => (
              <button
                key={m.id}
                onClick={() => { onChange(m.id); setOpen(false); }}
                className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-zinc-800 transition-colors ${
                  model === m.id ? 'bg-zinc-800' : ''
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-violet-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-zinc-100">{m.name}</span>
                  <span className="text-[10px] text-zinc-500 ml-2">{m.contextLength?.toLocaleString()} ctx</span>
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 shrink-0">PRO</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── MCP Connection Panel ──────────────────────────────────────────────────

function MCPConnectionsPanel({ agent }: { agent: NeotrixAgent }) {
  const [connecting, setConnecting] = useState(false);
  const [mcpUrl, setMcpUrl] = useState('');
  const [mcpToken, setMcpToken] = useState('');
  const [connectedServers, setConnectedServers] = useState<Array<{ name: string; url: string; status: 'connected' | 'error' }>>([]);

  const handleConnect = () => {
    if (!mcpUrl.trim()) return;
    const name = mcpUrl.replace(/^https?:\/\//, '').split('/')[0] || 'MCP Server';
    setConnectedServers(prev => [...prev, { name, url: mcpUrl, status: 'connected' }]);
    setMcpUrl('');
    setMcpToken('');
    setConnecting(false);
    // TODO: persist to backend — PATCH /v1/neotrix/agents/:id/mcp-servers
  };

  const handleDisconnect = (url: string) => {
    setConnectedServers(prev => prev.filter(s => s.url !== url));
  };

  return (
    <div className="space-y-3">
      {/* Existing connections */}
      {connectedServers.length === 0 ? (
        <div className="py-5 text-center px-4 border border-dashed border-zinc-800 rounded-lg bg-zinc-900/20">
          <Plug size={20} className="text-zinc-600 mx-auto mb-2 opacity-50" />
          <p className="text-xs font-semibold text-zinc-400">No MCP Servers Connected</p>
          <p className="text-[10px] text-zinc-600 mt-1 max-w-[200px] mx-auto">
            Connect external MCP servers to give your agent access to custom tools and data sources.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {connectedServers.map(server => (
            <div key={server.url} className="flex items-center gap-3 px-3 py-2.5 bg-zinc-900 border border-zinc-700/50 rounded-lg">
              <div className={`w-2 h-2 rounded-full shrink-0 ${server.status === 'connected' ? 'bg-emerald-400' : 'bg-red-400'}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-zinc-200 truncate">{server.name}</p>
                <p className="text-[10px] text-zinc-500 truncate">{server.url}</p>
              </div>
              <button
                onClick={() => handleDisconnect(server.url)}
                className="text-[10px] text-zinc-500 hover:text-red-400 transition-colors shrink-0"
              >
                Disconnect
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add new connection */}
      {connecting ? (
        <div className="space-y-2 p-3 bg-zinc-900 border border-zinc-700 rounded-lg">
          <p className="text-xs font-semibold text-zinc-300">Connect MCP Server</p>
          <input
            type="text"
            value={mcpUrl}
            onChange={e => setMcpUrl(e.target.value)}
            placeholder="https://mcp-server.example.com"
            className="w-full bg-zinc-950 border border-zinc-700 rounded-md px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/60"
          />
          <input
            type="password"
            value={mcpToken}
            onChange={e => setMcpToken(e.target.value)}
            placeholder="API token (optional)"
            className="w-full bg-zinc-950 border border-zinc-700 rounded-md px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/60"
          />
          <div className="flex gap-2">
            <button
              onClick={handleConnect}
              disabled={!mcpUrl.trim()}
              className="flex-1 bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white text-xs font-semibold py-1.5 rounded-md transition-colors"
            >
              Connect
            </button>
            <button
              onClick={() => setConnecting(false)}
              className="px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setConnecting(true)}
          className="w-full flex items-center justify-center gap-1.5 py-2 border border-dashed border-zinc-700 hover:border-zinc-600 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <Plug size={12} />
          Connect MCP Server
        </button>
      )}

      <p className="text-[10px] text-zinc-600 text-center leading-relaxed">
        MCP servers give your agent access to external APIs, databases, and custom tools at runtime.
      </p>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────

type AgentBuilderConfigProps = {
  agent: NeotrixAgent;
  saveStatus: SaveStatus;
  patchAgent: (patch: AgentConfigPatch) => void;
  saveNow: () => void;
};

export function AgentBuilderConfig({
  agent,
  saveStatus,
  patchAgent,
  saveNow,
}: AgentBuilderConfigProps) {
  // Local state mirrors agent — for controlled inputs with debounce
  const [name, setName] = useState(agent.name);
  const [role, setRole] = useState(agent.role ?? '');
  const [systemPrompt, setSystemPrompt] = useState(agent.systemPrompt ?? '');
  const [model, setModel] = useState(agent.model);
  const [temperature, setTemperature] = useState(agent.temperature);
  const [status, setStatus] = useState(agent.status);

  // Sync if parent agent changes (e.g., from chat-driven update)
  React.useEffect(() => {
    setName(agent.name);
    setRole(agent.role ?? '');
    setSystemPrompt(agent.systemPrompt ?? '');
    setModel(agent.model);
    setTemperature(agent.temperature);
    setStatus(agent.status);
  }, [agent]);

  const handleSkillToggle = (slug: string, active: boolean) => {
    const current = agent.skills ?? [];
    const updated = active
      ? [...current, slug]
      : current.filter(s => s !== slug);
    patchAgent({ skills: updated });
  };

  const enterSave = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); saveNow(); }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700">
      {/* Header */}
      <div className="sticky top-0 z-10 px-5 py-4 border-b border-zinc-800 bg-zinc-900/80 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-zinc-200">Agent Configuration</p>
            <p className="text-xs text-zinc-500 mt-0.5">Changes propagate to execution engine</p>
          </div>
          <SaveIndicator status={saveStatus} />
        </div>
      </div>

      {/* Sections */}
      <div className="divide-y divide-zinc-800">

        {/* Identity */}
        <Section icon={User} title="Identity" defaultOpen>
          <ConfigInput
            label="Agent Name"
            value={name}
            placeholder="e.g. Sales Manager AI"
            onChange={v => { setName(v); patchAgent({ name: v }); }}
            onBlur={saveNow}
            onKeyDown={enterSave}
          />
          <ConfigInput
            label="Role"
            value={role}
            placeholder="e.g. Customer Support Specialist"
            onChange={v => { setRole(v); patchAgent({ role: v }); }}
            onBlur={saveNow}
            onKeyDown={enterSave}
          />
          {/* Status toggle */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Status</label>
            <div className="flex gap-2">
              {(['ACTIVE', 'PAUSED', 'DRAFT'] as const).map(s => (
                <button
                  key={s}
                  onClick={() => { setStatus(s); patchAgent({ status: s }); saveNow(); }}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all ${
                    status === s
                      ? s === 'ACTIVE'
                        ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300'
                        : s === 'PAUSED'
                          ? 'bg-amber-600/20 border-amber-500/50 text-amber-300'
                          : 'bg-zinc-700 border-zinc-600 text-zinc-300'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-500 hover:border-zinc-600'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </Section>

        {/* Instructions */}
        <Section icon={FileText} title="Instructions (System Prompt)">
          <ConfigTextarea
            label="System Prompt"
            value={systemPrompt}
            placeholder='e.g. "You are a professional sales agent. Always be concise and goal-oriented."'
            onChange={v => { setSystemPrompt(v); patchAgent({ systemPrompt: v }); }}
            onBlur={saveNow}
            rows={6}
          />
        </Section>

        {/* Model */}
        <Section icon={Cpu} title="Model & Parameters">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">LLM Model</label>
            <ModelSelector model={model} onChange={v => { setModel(v); patchAgent({ model: v }); saveNow(); }} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Temperature</label>
              <span className="text-xs font-mono text-cyan-400">{temperature.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0} max={1} step={0.1}
              value={temperature}
              onChange={e => { const v = parseFloat(e.target.value); setTemperature(v); patchAgent({ temperature: v }); }}
              onMouseUp={saveNow}
              className="w-full accent-cyan-500"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>Precise</span><span>Creative</span>
            </div>
          </div>
        </Section>

        {/* Skills */}
        <Section icon={Layers} title="Skills (Execution Tools)">
          <SkillsPanel activeSkills={agent.skills ?? []} onToggle={handleSkillToggle} />
        </Section>

        {/* MCP Connections */}
        <Section icon={Plug} title="MCP Connections" defaultOpen>
          <MCPConnectionsPanel agent={agent} />
        </Section>

        {/* Access Rules (13.5) */}
        <Section icon={ShieldAlert} title="Access & Boundaries">
          <AccessRulesPanel />
        </Section>

        {/* Execution Feed (13.4) */}
        <Section icon={Activity} title="Execution Feed (Live)">
          <ExecutionFeedPanel agentId={agent.id} />
        </Section>

        {/* DAG Health */}
        <Section icon={Cpu} title="DAG Compilation Health" defaultOpen={true}>
          <DagHealthPanel agent={agent} />
        </Section>

        {/* Advanced */}
        <Section icon={Sliders} title="Advanced">
          <div className="rounded-lg bg-zinc-900 border border-zinc-700 px-4 py-3 space-y-1">
            <p className="text-xs font-medium text-zinc-300">Execution Engine</p>
            <p className="text-[11px] text-zinc-500">
              This agent runs via the Neotrix workflow engine. Skills above control which tools are
              available when the LLM reasons about tool calls during execution.
            </p>
          </div>
          <div className="rounded-lg bg-zinc-900 border border-zinc-700 px-4 py-3 space-y-1">
            <p className="text-xs font-medium text-zinc-300">Agent ID</p>
            <p className="text-[11px] font-mono text-zinc-500 break-all">{agent.id}</p>
          </div>
        </Section>
      </div>
    </div>
  );
}
