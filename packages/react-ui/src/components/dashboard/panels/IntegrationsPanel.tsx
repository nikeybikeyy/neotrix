import React from 'react';
import { ThemedPanel } from '../ThemedPanel';
import { ThemedPanelHeader } from '../ThemedPanelHeader';
import { useThemeContext } from '../ThemeProvider';
import { Link2, CheckCircle, AlertTriangle } from 'lucide-react';

interface Integration { name: string; status: 'CONNECTED' | 'RECONNECT_NEEDED' | 'DISCONNECTED'; }

interface IntegrationsPanelProps {
  integrations?: Integration[];
  loading?: boolean;
  error?: Error | null;
}

export function IntegrationsPanel({ integrations, loading, error }: IntegrationsPanelProps) {
  const { theme } = useThemeContext();

  if (error) return <ThemedPanel><p style={{ color: '#EF4444', fontSize: 12 }}>Failed to load integrations: {error.message}</p></ThemedPanel>;
  if (loading) return <ThemedPanel><ThemedPanelHeader title="Integrations" icon={<Link2 size={14} />} /><div style={{ height: 40, background: theme.colors.accentMuted, borderRadius: 8, animation: 'pulse 1.5s infinite' }} /></ThemedPanel>;
  if (!integrations?.length) return <ThemedPanel><ThemedPanelHeader title="Integrations" icon={<Link2 size={14} />} /><p style={{ color: theme.colors.textMuted, fontSize: 12 }}>No integrations connected.</p></ThemedPanel>;

  return (
    <ThemedPanel>
      <ThemedPanelHeader title="Integrations" icon={<Link2 size={14} />} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {integrations.map((int, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0' }}>
            <span style={{ fontSize: 12, color: theme.colors.text }}>{int.name}</span>
            {int.status === 'CONNECTED'
              ? <CheckCircle size={14} style={{ color: '#22C55E' }} />
              : <AlertTriangle size={14} style={{ color: '#F59E0B' }} />}
          </div>
        ))}
      </div>
    </ThemedPanel>
  );
}
