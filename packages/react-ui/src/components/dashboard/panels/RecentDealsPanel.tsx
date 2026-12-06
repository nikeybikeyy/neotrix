import React from 'react';
import { ThemedPanel } from '../ThemedPanel';
import { ThemedPanelHeader } from '../ThemedPanelHeader';
import { useThemeContext } from '../ThemeProvider';
import { DollarSign, ArrowUpRight } from 'lucide-react';

interface Deal { id: string; title: string; value: number; currency: string; stage: string; }
interface RecentDealsPanelProps { deals?: Deal[]; loading?: boolean; error?: Error | null; }

const STAGE_COLORS: Record<string, string> = { new: '#3B82F6', negotiation: '#F59E0B', won: '#22C55E', lost: '#EF4444' };

export function RecentDealsPanel({ deals, loading, error }: RecentDealsPanelProps) {
  const { theme } = useThemeContext();
  if (error) return <ThemedPanel><p style={{ color: '#EF4444', fontSize: 12 }}>Error: {error.message}</p></ThemedPanel>;
  if (loading) return <ThemedPanel><ThemedPanelHeader title="Recent Deals" icon={<DollarSign size={14} />} /><div style={{ height: 60, background: theme.colors.accentMuted, borderRadius: 8, animation: 'pulse 1.5s infinite' }} /></ThemedPanel>;
  if (!deals?.length) return <ThemedPanel><ThemedPanelHeader title="Recent Deals" icon={<DollarSign size={14} />} /><p style={{ color: theme.colors.textMuted, fontSize: 12 }}>No deals tracked yet.</p></ThemedPanel>;
  return (
    <ThemedPanel>
      <ThemedPanelHeader title="Recent Deals" icon={<DollarSign size={14} />} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {deals.slice(0, 5).map((d) => (
          <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
            <ArrowUpRight size={12} style={{ color: STAGE_COLORS[d.stage] || theme.colors.accent }} />
            <span style={{ color: theme.colors.text, flex: 1 }}>{d.title}</span>
            <span style={{ fontFamily: theme.fonts.data, color: theme.colors.accent, fontWeight: 600 }}>
              {d.currency} {d.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </ThemedPanel>
  );
}
