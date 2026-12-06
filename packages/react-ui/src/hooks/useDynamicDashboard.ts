import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface DashboardPanel {
  id: string;
  agentId: string;
  panelType: string;
  position: number;
  colSpan: number;
  rowSpan: number;
  enabled: boolean;
  config: Record<string, any>;
}

export interface DashboardData {
  contacts: any[];
  deals: any[];
  activities: any[];
  activeTasks: any[];
  dailyBriefs: any[];
}

export function useDynamicDashboard(agentId: string | undefined) {
  const queryClient = useQueryClient();

  const panelsQuery = useQuery<DashboardPanel[]>({
    queryKey: ['agent-dashboard-panels', agentId],
    queryFn: async () => {
      if (!agentId) throw new Error('Agent ID required');
      return api.get<DashboardPanel[]>(`/neotrix/agents/${agentId}/dashboard/panels`);
    },
    enabled: !!agentId,
    retry: 2,
  });

  const dataQuery = useQuery<DashboardData>({
    queryKey: ['agent-dashboard-data', agentId],
    queryFn: async () => {
      if (!agentId) throw new Error('Agent ID required');
      return api.get<DashboardData>(`/neotrix/agents/${agentId}/dashboard/data`);
    },
    enabled: !!agentId,
    refetchInterval: 30_000, // refresh data every 30s
    retry: 2,
  });

  const updateTheme = useMutation({
    mutationFn: async (theme: string) => {
      if (!agentId) throw new Error('Agent ID required');
      return api.patch(`/neotrix/agents/${agentId}/dashboard/theme`, { theme });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-dashboard-panels', agentId] });
    },
  });

  const initPanels = useMutation({
    mutationFn: async () => {
      if (!agentId) throw new Error('Agent ID required');
      return api.post(`/neotrix/agents/${agentId}/dashboard/init`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-dashboard-panels', agentId] });
    },
  });

  return {
    panels: panelsQuery.data ?? [],
    panelsLoading: panelsQuery.isLoading,
    panelsError: panelsQuery.error,

    data: dataQuery.data ?? { contacts: [], deals: [], activities: [], activeTasks: [], dailyBriefs: [] },
    dataLoading: dataQuery.isLoading,
    dataError: dataQuery.error,

    updateTheme,
    initPanels,
  };
}
