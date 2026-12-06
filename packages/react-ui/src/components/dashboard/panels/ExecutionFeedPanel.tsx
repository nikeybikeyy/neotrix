import React from 'react';
import { ThemedPanel } from '../ThemedPanel';
import { ThemedPanelHeader } from '../ThemedPanelHeader';
import { useThemeContext } from '../ThemeProvider';
import { Activity, CheckCircle, XCircle, Clock } from 'lucide-react';

interface ExecutionEvent { tool: string; status: 'success' | 'error'; timestamp: string; durationMs?: number; }
interface ExecutionFeedPanelProps { events?: ExecutionEvent[]; loading?: boolean; error?: Error | null; }

export function ExecutionFeedPanel({ events, loading, error }: ExecutionFeedPanelProps) {
  const { theme } = useThemeContext();
  if (error) return <ThemedPanel><p style={{ color: '#EF4444', fontSize: 12 }}>Error: {error.message}</p></ThemedPanel>;
  if (loading) return <ThemedPanel><ThemedPanelHeader title="Execution Feed" icon={<Activity size={14} />} /><div style={{ height: 80, background: theme.colors.accentMuted, borderRadius: 8, animation: 'pulse 1.5s infinite' }} /></ThemedPanel>;
  if (!events?.length) return <ThemedPanel><ThemedPanelHeader title="Execution Feed" icon={<Activity size={14} />} /><p style={{ color: theme.colors.textMuted, fontSize: 12 }}>No executions recorded yet.</p></ThemedPanel>;
  return (
    <ThemedPanel>
      <ThemedPanelHeader title="Execution Feed" icon={<Activity size={14} />} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 200, overflowY: 'auto' }}>
        {events.map((e, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, padding: '3px 0', borderBottom: `1px solid ${theme.colors.panelBorder}` }}>
            {e.status === 'success' ? <CheckCircle size={12} style={{ color: '#22C55E', flexShrink: 0 }} /> : <XCircle size={12} style={{ color: '#EF4444', flexShrink: 0 }} />}
            <span style={{ color: theme.colors.text, flex: 1, fontFamily: theme.fonts.data }}>{e.tool}</span>
            {e.durationMs && <span style={{ color: theme.colors.textMuted, display: 'flex', alignItems: 'center', gap: 2 }}><Clock size={10} />{e.durationMs}ms</span>}
          </div>
        ))}
      </div>
    </ThemedPanel>
  );
}
