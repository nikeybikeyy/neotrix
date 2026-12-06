import React from 'react';
import { ThemedPanel } from '../ThemedPanel';
import { ThemedPanelHeader } from '../ThemedPanelHeader';
import { useThemeContext } from '../ThemeProvider';
import { Shield, Lock, Globe } from 'lucide-react';

interface AccessRule { label: string; type: 'public' | 'private'; }
interface AccessRulesPanelProps { rules?: AccessRule[]; loading?: boolean; error?: Error | null; }

export function AccessRulesPanel({ rules, loading, error }: AccessRulesPanelProps) {
  const { theme } = useThemeContext();
  if (error) return <ThemedPanel><p style={{ color: '#EF4444', fontSize: 12 }}>Error: {error.message}</p></ThemedPanel>;
  if (loading) return <ThemedPanel><ThemedPanelHeader title="Access Rules" icon={<Shield size={14} />} /><div style={{ height: 40, background: theme.colors.accentMuted, borderRadius: 8, animation: 'pulse 1.5s infinite' }} /></ThemedPanel>;
  if (!rules?.length) return <ThemedPanel><ThemedPanelHeader title="Access Rules" icon={<Shield size={14} />} /><p style={{ color: theme.colors.textMuted, fontSize: 12 }}>No access rules configured.</p></ThemedPanel>;
  return (
    <ThemedPanel>
      <ThemedPanelHeader title="Access Rules" icon={<Shield size={14} />} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {rules.map((r, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: theme.colors.text }}>
            {r.type === 'public' ? <Globe size={12} style={{ color: '#22C55E' }} /> : <Lock size={12} style={{ color: '#F59E0B' }} />}
            <span>{r.label}</span>
          </div>
        ))}
      </div>
    </ThemedPanel>
  );
}
