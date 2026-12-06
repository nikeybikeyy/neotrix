import React, { Suspense, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { ArrowLeft, GripVertical, AlertCircle, Loader2, CodeXml, LayoutTemplate, Maximize2 } from 'lucide-react';
import { useAgentBuilder } from '@/features/agents/use-agent-builder';
import { AgentBuilderChat } from '@/features/agents/AgentBuilderChat';
import { AgentBuilderConfig } from '@/features/agents/AgentBuilderConfig';
import { AgentCanvasPane } from '@/features/agents/AgentCanvasPane';

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-8 bg-background">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center">
        <AlertCircle size={22} className="text-destructive" />
      </div>
      <div>
        <p className="text-sm font-bold text-foreground font-syne">Operator synchronization failed</p>
        <p className="text-xs text-muted-foreground font-space mt-1">{message}</p>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center h-full gap-3 bg-background">
      <Loader2 size={20} className="animate-spin text-primary" />
      <span className="text-sm font-space text-muted-foreground">Initializing Operator...</span>
    </div>
  );
}

export function AgentBuilderPage() {
  const { agentId } = useParams<{ agentId: string }>();
  const navigate = useNavigate();

  type ViewMode = 'DEFAULT' | 'ADVANCED' | 'FULL_CANVAS';
  const [viewMode, setViewMode] = useState<ViewMode>('DEFAULT');

  // Shortcut Ctrl+Shift+V
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        setViewMode(m => m === 'DEFAULT' ? 'ADVANCED' : m === 'ADVANCED' ? 'FULL_CANVAS' : 'DEFAULT');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!agentId) {
    return <ErrorState message="No agent ID provided in the URL." />;
  }

  const {
    agent,
    agentLoading,
    saveStatus,
    messages,
    isChatLoading,
    patchAgent,
    saveNow,
    sendChatMessage,
  } = useAgentBuilder(agentId);

  if (agentLoading) return <LoadingState />;
  if (!agent) return <ErrorState message="Operator not found or you do not have access." />;

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* ── Top bar ── */}
      <div className="shrink-0 h-14 flex items-center justify-between px-5 border-b border-border/60 bg-black/40 backdrop-blur-md z-10 relative shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm font-space"
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>

          <div className="h-5 w-px bg-border/80 mx-1" />

          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${
              agent.status === 'ACTIVE' ? 'bg-[#00E5CC] animate-pulse shadow-[0_0_8px_#00E5CC]'
              : agent.status === 'PAUSED' ? 'bg-[#FF9800]'
              : 'bg-muted-foreground'
            }`} />
            <span className="text-sm font-black text-foreground font-syne">{agent.name}</span>
            <span className="text-xs text-muted-foreground font-space">— Operations OS</span>
          </div>
        </div>

        <div className="flex items-center gap-5">
          {/* View Mode Toggles */}
          <div className="flex items-center bg-black/20 border border-white/5 rounded-xl p-1 shadow-inner backdrop-blur-sm">
            <button 
              onClick={() => setViewMode('DEFAULT')}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === 'DEFAULT' ? 'bg-white/10 text-foreground shadow-sm' : 'text-muted-foreground/60 hover:text-foreground hover:bg-white/5'}`}
              title="Narrative Operations Console (Default)"
            >
              <LayoutTemplate size={15} />
            </button>
            <button 
              onClick={() => setViewMode('ADVANCED')}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === 'ADVANCED' ? 'bg-white/10 text-foreground shadow-sm' : 'text-muted-foreground/60 hover:text-foreground hover:bg-white/5'}`}
              title="Advanced Orchestration X-Ray (Ctrl+Shift+V)"
            >
              <CodeXml size={15} />
            </button>
            <button 
              onClick={() => setViewMode('FULL_CANVAS')}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === 'FULL_CANVAS' ? 'bg-white/10 text-foreground shadow-sm' : 'text-muted-foreground/60 hover:text-foreground hover:bg-white/5'}`}
              title="Engineering Matrix Projection"
            >
              <Maximize2 size={15} />
            </button>
          </div>

          <div className="h-5 w-px bg-border/80" />

          <span className="text-[11px] text-muted-foreground/50 font-mono tracking-wider">{agentId}</span>
          <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
            agent.status === 'ACTIVE'
              ? 'bg-[#00E5CC]/10 border-[#00E5CC]/30 text-[#00E5CC]'
              : agent.status === 'PAUSED'
              ? 'bg-[#FF9800]/10 border-[#FF9800]/30 text-[#FF9800]'
              : 'bg-muted/10 border-border/50 text-muted-foreground'
          }`}>
            {agent.status}
          </div>
        </div>
      </div>

      {/* ── Split Panes ── */}
      <div className="flex-1 overflow-hidden relative">
        {viewMode === 'FULL_CANVAS' ? (
          <AgentCanvasPane agent={agent} onPatch={patchAgent} />
        ) : (
          <PanelGroup direction="horizontal" autoSaveId={`agent-builder-split-${viewMode}`}>
            {/* Left: AI Configuration Chat */}
            <Panel defaultSize={viewMode === 'ADVANCED' ? 30 : 50} minSize={20} maxSize={70}>
              <AgentBuilderChat
                agentName={agent.name}
                messages={messages}
                isChatLoading={isChatLoading}
                onSendMessage={sendChatMessage}
              />
            </Panel>

            <PanelResizeHandle className="w-1.5 bg-border/50 hover:bg-primary/50 transition-colors relative flex items-center justify-center group cursor-col-resize z-10">
              <GripVertical size={14} className="text-muted-foreground/50 group-hover:text-primary transition-colors" />
            </PanelResizeHandle>

            {/* Config Panel */}
            <Panel defaultSize={viewMode === 'ADVANCED' ? 35 : 50} minSize={20} maxSize={70}>
              <AgentBuilderConfig
                agent={agent}
                saveStatus={saveStatus}
                patchAgent={patchAgent}
                saveNow={saveNow}
              />
            </Panel>

            {/* Canvas Pane (Advanced mode only) */}
            {viewMode === 'ADVANCED' && (
              <>
                <PanelResizeHandle className="w-1.5 bg-border/50 hover:bg-secondary/50 transition-colors relative flex items-center justify-center group cursor-col-resize z-10">
                  <GripVertical size={14} className="text-muted-foreground/50 group-hover:text-secondary transition-colors" />
                </PanelResizeHandle>
                <Panel defaultSize={35} minSize={20}>
                  <div className="h-full border-l border-border/50 flex flex-col relative">
                    <div className="absolute top-0 w-full h-8 bg-gradient-to-b from-background/90 to-transparent z-10 pointer-events-none" />
                    <AgentCanvasPane agent={agent} onPatch={patchAgent} />
                  </div>
                </Panel>
              </>
            )}
          </PanelGroup>
        )}
      </div>
    </div>
  );
}
