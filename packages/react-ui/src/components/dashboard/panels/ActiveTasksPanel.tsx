import React from 'react';
import { ThemedPanel } from '../ThemedPanel';
import { ThemedPanelHeader } from '../ThemedPanelHeader';
import { useThemeContext } from '../ThemeProvider';
import { ListTodo, Circle } from 'lucide-react';

interface Task { id: string; title: string; status: string; priority: string; }
interface ActiveTasksPanelProps { tasks?: Task[]; loading?: boolean; error?: Error | null; }

const STATUS_COLORS: Record<string, string> = { TODO: '#6B7280', IN_PROGRESS: '#3B82F6', DONE: '#22C55E', ERROR: '#EF4444' };

export function ActiveTasksPanel({ tasks, loading, error }: ActiveTasksPanelProps) {
  const { theme } = useThemeContext();
  if (error) return <ThemedPanel><p style={{ color: '#EF4444', fontSize: 12 }}>Error: {error.message}</p></ThemedPanel>;
  if (loading) return <ThemedPanel><ThemedPanelHeader title="Active Tasks" icon={<ListTodo size={14} />} /><div style={{ height: 60, background: theme.colors.accentMuted, borderRadius: 8, animation: 'pulse 1.5s infinite' }} /></ThemedPanel>;
  if (!tasks?.length) return <ThemedPanel><ThemedPanelHeader title="Active Tasks" icon={<ListTodo size={14} />} /><p style={{ color: theme.colors.textMuted, fontSize: 12 }}>No active tasks.</p></ThemedPanel>;
  return (
    <ThemedPanel>
      <ThemedPanelHeader title="Active Tasks" icon={<ListTodo size={14} />} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {tasks.slice(0, 8).map((t) => (
          <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: theme.colors.text }}>
            <Circle size={8} fill={STATUS_COLORS[t.status] || '#6B7280'} style={{ color: STATUS_COLORS[t.status] || '#6B7280' }} />
            <span style={{ flex: 1 }}>{t.title}</span>
            <span style={{ fontSize: 10, color: theme.colors.textMuted, textTransform: 'uppercase' }}>{t.priority}</span>
          </div>
        ))}
      </div>
    </ThemedPanel>
  );
}
