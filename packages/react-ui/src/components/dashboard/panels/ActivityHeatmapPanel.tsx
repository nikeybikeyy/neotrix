import React from 'react';
import { ThemedPanel } from '../ThemedPanel';
import { ThemedPanelHeader } from '../ThemedPanelHeader';
import { useThemeContext } from '../ThemeProvider';
import { BarChart3 } from 'lucide-react';

interface ActivityDay { date: string; count: number; }
interface ActivityHeatmapPanelProps { data?: ActivityDay[]; loading?: boolean; error?: Error | null; }

export function ActivityHeatmapPanel({ data, loading, error }: ActivityHeatmapPanelProps) {
  const { theme } = useThemeContext();
  if (error) return <ThemedPanel><p style={{ color: '#EF4444', fontSize: 12 }}>Error: {error.message}</p></ThemedPanel>;
  if (loading) return <ThemedPanel><ThemedPanelHeader title="Activity" icon={<BarChart3 size={14} />} /><div style={{ height: 60, background: theme.colors.accentMuted, borderRadius: 8, animation: 'pulse 1.5s infinite' }} /></ThemedPanel>;
  if (!data?.length) return <ThemedPanel><ThemedPanelHeader title="Activity" icon={<BarChart3 size={14} />} /><p style={{ color: theme.colors.textMuted, fontSize: 12 }}>No activity recorded yet.</p></ThemedPanel>;

  const max = Math.max(...data.map(d => d.count), 1);

  return (
    <ThemedPanel>
      <ThemedPanelHeader title="Activity (7 Days)" icon={<BarChart3 size={14} />} />
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 60 }}>
        {data.slice(-7).map((d, i) => {
          const pct = (d.count / max) * 100;
          return (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <div style={{
                width: '100%', minHeight: 4,
                height: `${Math.max(pct, 4)}%`,
                background: pct > 60 ? theme.colors.accent : theme.colors.accentMuted,
                borderRadius: 2,
                transition: `all ${theme.animation.duration} ${theme.animation.easing}`,
              }} />
              <span style={{ fontSize: 8, color: theme.colors.textMuted }}>{d.date.slice(-2)}</span>
            </div>
          );
        })}
      </div>
    </ThemedPanel>
  );
}
