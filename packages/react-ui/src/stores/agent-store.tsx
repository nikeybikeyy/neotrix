import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { Agent, McpTool } from '@/types/neotrix';

interface AgentStore {
  agents: Agent[];
  addAgent: (agent: Agent) => void;
  updateAgent: (agentId: string, updates: Partial<Agent>) => void;
  toggleMcp: (agentId: string, toolId: string) => void;
  addMcpTool: (agentId: string, tool: McpTool) => void;
}

const AgentContext = createContext<AgentStore | null>(null);

export function AgentProvider({ children }: { children: ReactNode }) {
  const [agents, setAgents] = useState<Agent[]>([]);

  const addAgent = useCallback((agent: Agent) => {
    setAgents(prev => [...prev, agent]);
  }, []);

  const updateAgent = useCallback((agentId: string, updates: Partial<Agent>) => {
    setAgents(prev => prev.map(a => a.id === agentId ? { ...a, ...updates } : a));
  }, []);

  const toggleMcp = useCallback((agentId: string, toolId: string) => {
    setAgents(prev => prev.map(a => {
      if (a.id !== agentId) return a;
      return {
        ...a,
        mcpTools: a.mcpTools.map(t =>
          t.id === toolId
            ? { ...t, status: t.status === 'connected' ? 'disconnected' as const : 'connected' as const }
            : t
        ),
      };
    }));
  }, []);

  const addMcpTool = useCallback((agentId: string, tool: McpTool) => {
    setAgents(prev => prev.map(a => {
      if (a.id !== agentId) return a;
      if (a.mcpTools.some(t => t.id === tool.id)) return a;
      return { ...a, mcpTools: [...a.mcpTools, { ...tool, status: 'connected' as const }] };
    }));
  }, []);

  return (
    <AgentContext.Provider value={{ agents, addAgent, updateAgent, toggleMcp, addMcpTool }}>
      {children}
    </AgentContext.Provider>
  );
}

export function useAgentStore() {
  const ctx = useContext(AgentContext);
  if (!ctx) throw new Error('useAgentStore must be used within AgentProvider');
  return ctx;
}
