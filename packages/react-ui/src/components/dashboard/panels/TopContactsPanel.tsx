import React from 'react';
import { ThemedPanel } from '../ThemedPanel';
import { ThemedPanelHeader } from '../ThemedPanelHeader';
import { useThemeContext } from '../ThemeProvider';
import { Users, Mail } from 'lucide-react';

interface Contact { id: string; name: string; email?: string; company?: string; status: string; }
interface TopContactsPanelProps { contacts?: Contact[]; loading?: boolean; error?: Error | null; }

export function TopContactsPanel({ contacts, loading, error }: TopContactsPanelProps) {
  const { theme } = useThemeContext();
  if (error) return <ThemedPanel><p style={{ color: '#EF4444', fontSize: 12 }}>Error: {error.message}</p></ThemedPanel>;
  if (loading) return <ThemedPanel><ThemedPanelHeader title="Top Contacts" icon={<Users size={14} />} /><div style={{ height: 60, background: theme.colors.accentMuted, borderRadius: 8, animation: 'pulse 1.5s infinite' }} /></ThemedPanel>;
  if (!contacts?.length) return <ThemedPanel><ThemedPanelHeader title="Top Contacts" icon={<Users size={14} />} /><p style={{ color: theme.colors.textMuted, fontSize: 12 }}>No contacts yet.</p></ThemedPanel>;
  return (
    <ThemedPanel>
      <ThemedPanelHeader title="Top Contacts" icon={<Users size={14} />} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {contacts.slice(0, 6).map((c) => (
          <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
            <div style={{ width: 24, height: 24, borderRadius: '50%', background: theme.colors.accentMuted, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style={{ fontSize: 10, fontWeight: 600, color: theme.colors.accent }}>{c.name.charAt(0).toUpperCase()}</span>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ color: theme.colors.text }}>{c.name}</div>
              {c.company && <div style={{ fontSize: 10, color: theme.colors.textMuted }}>{c.company}</div>}
            </div>
            {c.email && <Mail size={12} style={{ color: theme.colors.textMuted }} />}
          </div>
        ))}
      </div>
    </ThemedPanel>
  );
}
