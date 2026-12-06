import React from 'react';
import { ThemedPanel } from '../ThemedPanel';
import { ThemedPanelHeader } from '../ThemedPanelHeader';
import { useThemeContext } from '../ThemeProvider';
import { Brain, TrendingUp } from 'lucide-react';

interface Pattern { patternType: string; triggerDescription: string; confidenceScore: number; successCount: number; }
interface LearnedPatternsPanelProps { patterns?: Pattern[]; loading?: boolean; error?: Error | null; }

export function LearnedPatternsPanel({ patterns, loading, error }: LearnedPatternsPanelProps) {
  const { theme } = useThemeContext();
  if (error) return <ThemedPanel><p style={{ color: '#EF4444', fontSize: 12 }}>Error: {error.message}</p></ThemedPanel>;
  if (loading) return <ThemedPanel><ThemedPanelHeader title="Learned Patterns" icon={<Brain size={14} />} /><div style={{ height: 60, background: theme.colors.accentMuted, borderRadius: 8, animation: 'pulse 1.5s infinite' }} /></ThemedPanel>;
  if (!patterns?.length) return <ThemedPanel><ThemedPanelHeader title="Learned Patterns" icon={<Brain size={14} />} /><p style={{ color: theme.colors.textMuted, fontSize: 12 }}>No patterns learned yet.</p></ThemedPanel>;
  return (
    <ThemedPanel>
      <ThemedPanelHeader title="Learned Patterns" icon={<Brain size={14} />} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {patterns.slice(0, 5).map((p, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
            <TrendingUp size={12} style={{ color: theme.colors.accent }} />
            <span style={{ color: theme.colors.text, flex: 1 }}>{p.triggerDescription}</span>
            <span style={{ color: theme.colors.textMuted, fontFamily: theme.fonts.data, fontSize: 10 }}>{Math.round(p.confidenceScore * 100)}%</span>
          </div>
        ))}
      </div>
    </ThemedPanel>
  );
}
