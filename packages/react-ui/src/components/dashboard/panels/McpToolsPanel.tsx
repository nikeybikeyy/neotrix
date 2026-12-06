import React from 'react';
import { ThemedPanel } from '../ThemedPanel';
import { ThemedPanelHeader } from '../ThemedPanelHeader';
import { useThemeContext } from '../ThemeProvider';
import { Terminal, Server } from 'lucide-react';

interface McpTool { name: string; serverUrl: string; }
interface McpToolsPanelProps { tools?: McpTool[]; loading?: boolean; error?: Error | null; }

export function McpToolsPanel({ tools, loading, error }: McpToolsPanelProps) {
  const { theme } = useThemeContext();
  if (error) return <ThemedPanel><p style={{ color: '#EF4444', fontSize: 12 }}>Error: {error.message}</p></ThemedPanel>;
  if (loading) return <ThemedPanel><ThemedPanelHeader title="MCP Tools" icon={<Terminal size={14} />} /><div style={{ height: 60, background: theme.colors.accentMuted, borderRadius: 8, animation: 'pulse 1.5s infinite' }} /></ThemedPanel>;
  if (!tools?.length) return <ThemedPanel><ThemedPanelHeader title="MCP Tools" icon={<Terminal size={14} />} /><p style={{ color: theme.colors.textMuted, fontSize: 12 }}>No MCP tools connected.</p></ThemedPanel>;
  return (
    <ThemedPanel>
      <ThemedPanelHeader title="MCP Tools" icon={<Terminal size={14} />} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {tools.map((t, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
            <Server size={12} style={{ color: theme.colors.accent }} />
            <span style={{ color: theme.colors.text }}>{t.name}</span>
            <span style={{ fontSize: 10, color: theme.colors.textMuted, fontFamily: theme.fonts.data }}>{t.serverUrl}</span>
          </div>
        ))}
      </div>
    </ThemedPanel>
  );
}
