import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface AgentLiveStatus {
  isOnline: boolean;
  lastActiveAt: string | null;
  activeTaskCount: number;
  status: 'active' | 'idle' | 'error' | 'offline';
}

export function useAgentLiveStatus(agentId: string | undefined) {
  return useQuery<AgentLiveStatus>({
    queryKey: ['agent-live-status', agentId],
    queryFn: async () => {
      if (!agentId) throw new Error('Agent ID required');
      const agent = await api.get<{ status: string; lastActiveAt: string | null }>(`/neotrix/agents/${agentId}`);
      return {
        isOnline: agent.status === 'active',
        lastActiveAt: agent.lastActiveAt,
        activeTaskCount: 0,
        status: (agent.status || 'offline') as AgentLiveStatus['status'],
      };
    },
    enabled: !!agentId,
    refetchInterval: 10_000, // poll every 10s
    retry: 2,
  });
}
