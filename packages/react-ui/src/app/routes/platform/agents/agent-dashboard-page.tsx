import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDynamicDashboard } from '@/hooks/useDynamicDashboard';
import { useAgentLiveStatus } from '@/hooks/useAgentLiveStatus';
import { ThemeProvider } from '@/components/dashboard/ThemeProvider';
import { ThemePicker } from '@/components/dashboard/ThemePicker';
import { IdentityPanel } from '@/components/dashboard/panels/IdentityPanel';
import { QuickActionsPanel } from '@/components/dashboard/panels/QuickActionsPanel';
import { IntegrationsPanel } from '@/components/dashboard/panels/IntegrationsPanel';
import { AccessRulesPanel } from '@/components/dashboard/panels/AccessRulesPanel';
import { ExecutionFeedPanel } from '@/components/dashboard/panels/ExecutionFeedPanel';
import { ActiveTasksPanel } from '@/components/dashboard/panels/ActiveTasksPanel';
import { LearnedPatternsPanel } from '@/components/dashboard/panels/LearnedPatternsPanel';
import { McpToolsPanel } from '@/components/dashboard/panels/McpToolsPanel';
import { RecentDealsPanel } from '@/components/dashboard/panels/RecentDealsPanel';
import { TopContactsPanel } from '@/components/dashboard/panels/TopContactsPanel';
import { ActivityHeatmapPanel } from '@/components/dashboard/panels/ActivityHeatmapPanel';
import { ThemeCode } from '@neotrix/shared';
import { Palette, RefreshCw, X, Circle } from 'lucide-react';

export default function AgentDashboardPage() {
  const { id: agentId } = useParams<{ id: string }>();
  const [themePickerOpen, setThemePickerOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<ThemeCode>('command');

  const { panels, panelsLoading, panelsError, data, dataLoading, dataError, updateTheme, initPanels } = useDynamicDashboard(agentId);
  const { data: liveStatus, isLoading: statusLoading, error: statusError } = useAgentLiveStatus(agentId);

  const handleThemeSelect = (theme: ThemeCode) => {
    setCurrentTheme(theme);
    updateTheme.mutate(theme);
    setThemePickerOpen(false);
  };

  // If no panels exist, auto-init
  React.useEffect(() => {
    if (!panelsLoading && panels.length === 0 && !panelsError) {
      initPanels.mutate();
    }
  }, [panelsLoading, panels.length, panelsError]);

  return (
    <ThemeProvider themeCode={currentTheme}>
      <div style={{ padding: '24px', minHeight: '100vh' }}>
        {/* Identity Rail */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: 'var(--theme-accent, #F0EEFF)', fontFamily: 'var(--theme-font-display)' }}>
              Agent Dashboard
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Circle
                size={8}
                fill={liveStatus?.isOnline ? '#22C55E' : '#6B7280'}
                style={{ color: liveStatus?.isOnline ? '#22C55E' : '#6B7280' }}
              />
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase' }}>
                {statusLoading ? 'checking...' : statusError ? 'error' : liveStatus?.status || 'offline'}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => initPanels.mutate()}
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F0EEFF', fontSize: 12, cursor: 'pointer' }}
            >
              <RefreshCw size={12} /> Reset Panels
            </button>
            <button
              onClick={() => setThemePickerOpen(!themePickerOpen)}
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F0EEFF', fontSize: 12, cursor: 'pointer' }}
            >
              <Palette size={12} /> Theme
            </button>
          </div>
        </div>

        {/* Theme Picker Modal */}
        {themePickerOpen && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: 'var(--s1, #0D0B14)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, width: 480, maxHeight: '80vh', overflow: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 16px 0' }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#F0EEFF' }}>Select Theme</span>
                <button onClick={() => setThemePickerOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#F0EEFF' }}><X size={16} /></button>
              </div>
              <ThemePicker currentTheme={currentTheme} onSelect={handleThemeSelect} />
            </div>
          </div>
        )}

        {/* Error Banner */}
        {(panelsError || dataError) && (
          <div style={{ padding: '12px 16px', marginBottom: 16, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#EF4444', fontSize: 12 }}>
            Dashboard error: {(panelsError as Error)?.message || (dataError as Error)?.message || 'Unknown error'}
          </div>
        )}

        {/* 3-Column Panel Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--theme-density, 16px)' }}>
          <IdentityPanel agent={liveStatus ? { name: 'Agent', status: liveStatus.status } : null} loading={statusLoading} error={statusError as Error | null} />
          <div style={{ gridColumn: 'span 2' }}>
            <QuickActionsPanel loading={panelsLoading} />
          </div>
          <IntegrationsPanel loading={panelsLoading} />
          <div style={{ gridColumn: 'span 2' }}>
            <AccessRulesPanel loading={panelsLoading} />
          </div>
          <div style={{ gridColumn: 'span 3' }}>
            <ExecutionFeedPanel loading={dataLoading} error={dataError as Error | null} />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <ActiveTasksPanel tasks={data.activeTasks} loading={dataLoading} error={dataError as Error | null} />
          </div>
          <LearnedPatternsPanel loading={dataLoading} />
          <div style={{ gridColumn: 'span 3' }}>
            <McpToolsPanel loading={panelsLoading} />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <RecentDealsPanel deals={data.deals} loading={dataLoading} error={dataError as Error | null} />
          </div>
          <TopContactsPanel contacts={data.contacts} loading={dataLoading} error={dataError as Error | null} />
          <div style={{ gridColumn: 'span 3' }}>
            <ActivityHeatmapPanel loading={dataLoading} error={dataError as Error | null} />
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
}
