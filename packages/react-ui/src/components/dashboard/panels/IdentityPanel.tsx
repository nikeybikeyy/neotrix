import React from 'react';
import { ThemedPanel } from '../ThemedPanel';
import { ThemedPanelHeader } from '../ThemedPanelHeader';
import { useThemeContext } from '../ThemeProvider';
import { User, Briefcase, MapPin } from 'lucide-react';

interface IdentityPanelProps {
  agent: { name?: string; role?: string; status?: string; avatar?: string } | null;
  loading?: boolean;
  error?: Error | null;
}

export function IdentityPanel({ agent, loading, error }: IdentityPanelProps) {
  const { theme } = useThemeContext();

  if (error) return <ThemedPanel><p style={{ color: '#EF4444', fontSize: 12 }}>Failed to load identity: {error.message}</p></ThemedPanel>;
  if (loading) return <ThemedPanel><div style={{ height: 80, background: theme.colors.accentMuted, borderRadius: 8, animation: 'pulse 1.5s infinite' }} /></ThemedPanel>;
  if (!agent) return <ThemedPanel><p style={{ color: theme.colors.textMuted, fontSize: 12 }}>No agent data available.</p></ThemedPanel>;

  return (
    <ThemedPanel>
      <ThemedPanelHeader title="Identity" icon={<User size={14} />} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ fontFamily: theme.fonts.display, fontSize: 18, fontWeight: 700, color: theme.colors.text }}>{agent.name || 'Unnamed Agent'}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Briefcase size={12} style={{ color: theme.colors.textMuted }} />
          <span style={{ fontSize: 12, color: theme.colors.textMuted }}>{agent.role || 'No role assigned'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <MapPin size={12} style={{ color: theme.colors.accent }} />
          <span style={{ fontSize: 12, color: theme.colors.accent, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{agent.status || 'offline'}</span>
        </div>
      </div>
    </ThemedPanel>
  );
}
