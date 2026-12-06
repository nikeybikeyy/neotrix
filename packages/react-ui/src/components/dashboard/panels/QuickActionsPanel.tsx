import React from 'react';
import { ThemedPanel } from '../ThemedPanel';
import { ThemedPanelHeader } from '../ThemedPanelHeader';
import { useThemeContext } from '../ThemeProvider';
import { Zap, Plus, Settings, RefreshCw } from 'lucide-react';

interface QuickAction { label: string; icon: React.ReactNode; onClick: () => void; }

interface QuickActionsPanelProps {
  actions?: QuickAction[];
  loading?: boolean;
  error?: Error | null;
}

const DEFAULT_ACTIONS: QuickAction[] = [
  { label: 'New Contact', icon: <Plus size={14} />, onClick: () => {} },
  { label: 'Run Agent', icon: <RefreshCw size={14} />, onClick: () => {} },
  { label: 'Settings', icon: <Settings size={14} />, onClick: () => {} },
];

export function QuickActionsPanel({ actions, loading, error }: QuickActionsPanelProps) {
  const { theme } = useThemeContext();
  const items = actions ?? DEFAULT_ACTIONS;

  if (error) return <ThemedPanel><p style={{ color: '#EF4444', fontSize: 12 }}>Failed to load actions: {error.message}</p></ThemedPanel>;
  if (loading) return <ThemedPanel><div style={{ height: 60, background: theme.colors.accentMuted, borderRadius: 8, animation: 'pulse 1.5s infinite' }} /></ThemedPanel>;

  return (
    <ThemedPanel>
      <ThemedPanelHeader title="Quick Actions" icon={<Zap size={14} />} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {items.map((a, i) => (
          <button key={i} onClick={a.onClick} style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px',
            background: theme.colors.accentMuted, border: `1px solid ${theme.colors.panelBorder}`,
            borderRadius: theme.layout.cardRadius, color: theme.colors.text,
            fontSize: 12, cursor: 'pointer', transition: `all ${theme.animation.duration} ${theme.animation.easing}`,
          }}>
            {a.icon} {a.label}
          </button>
        ))}
      </div>
    </ThemedPanel>
  );
}
