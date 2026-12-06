import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED' | 'CANCELED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface AgentTask {
    id: string;
    projectId: string;
    agentId: string;
    title: string;
    description?: string;
    status: TaskStatus;
    priority: TaskPriority;
    inputData?: any;
    outputData?: any;
    linkedRunId?: string;
    created: string;
    updated: string;
    dueDate?: string;
}

export const taskHooks = {
    useTasks: (agentId: string) => {
        return useQuery({
            queryKey: ['tasks', agentId],
            queryFn: () => api.get<AgentTask[]>(`/v1/agents/${agentId}/tasks`),
            enabled: !!agentId,
        });
    },

    useCreateTask: () => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: ({ agentId, data }: { agentId: string, data: Partial<AgentTask> }) => 
                api.post<AgentTask>(`/v1/agents/${agentId}/tasks`, data),
            onSuccess: (_, { agentId }) => {
                queryClient.invalidateQueries({ queryKey: ['tasks', agentId] });
            },
        });
    },

    useUpdateTask: () => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: ({ agentId, taskId, data }: { agentId: string, taskId: string, data: Partial<AgentTask> }) => 
                api.patch<AgentTask>(`/v1/agents/${agentId}/tasks/${taskId}`, data),
            onSuccess: (_, { agentId }) => {
                queryClient.invalidateQueries({ queryKey: ['tasks', agentId] });
            },
        });
    }
};
