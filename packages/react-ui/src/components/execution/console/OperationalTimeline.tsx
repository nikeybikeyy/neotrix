import React from 'react';
import { Terminal, Clock, CheckCircle2, AlertTriangle, Info, Loader2 } from 'lucide-react';
import { useConsoleStream } from './realtime-console-stream';

function getEventIcon(type: string) {
  switch (type) {
    case 'tool_result':
    case 'goal_achieved':
    case 'plan_approved':
    case 'step_completed':
      return CheckCircle2;
    case 'execution_error':
    case 'step_failed':
      return AlertTriangle;
    case 'tool_call':
    case 'planning_step':
    case 'model_routing':
      return Terminal;
    default:
      return Info;
  }
}

function getEventColor(type: string) {
  switch (type) {
    case 'tool_result':
    case 'goal_achieved':
    case 'plan_approved':
    case 'step_completed':
      return 'bg-green';
    case 'execution_error':
    case 'step_failed':
      return 'bg-danger';
    case 'tool_call':
    case 'planning_step':
    case 'model_routing':
      return 'bg-sky';
    default:
      return 'bg-text-faint';
  }
}

export function OperationalTimeline() {
  const { connected, events, error } = useConsoleStream();

  return (
    <div className="flex flex-col h-full bg-bg-base border-r border-border">
      <header className="shrink-0 px-8 py-6 border-b border-border/50 bg-bg-surface/30">
        <h1 className="text-2xl font-normal tracking-tight text-text-primary mb-1">
          Operational Timeline
        </h1>
        <p className="text-sm font-medium text-text-muted flex items-center gap-2">
          {connected ? (
            <>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green/40 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green"></span>
              </span>
              Live causality feed
            </>
          ) : (
            <>
              <span className="flex h-2 w-2 rounded-full bg-amber"></span>
              {error || 'Connecting...'}
            </>
          )}
        </p>
      </header>

      <div className="flex-1 overflow-y-auto scrollbar-hover p-8">
        <div className="max-w-3xl mx-auto">
          {events.length === 0 && connected && (
            <div className="flex flex-col items-center justify-center h-48 text-text-muted">
              <Clock className="w-8 h-8 mb-3 opacity-50" />
              <p className="text-sm">Waiting for execution events...</p>
              <p className="text-xs mt-1 opacity-60">Run an agent to see its timeline here</p>
            </div>
          )}

          {events.length === 0 && !connected && (
            <div className="flex flex-col items-center justify-center h-48 text-text-muted">
              <Loader2 className="w-8 h-8 mb-3 animate-spin opacity-50" />
              <p className="text-sm">Connecting to execution stream...</p>
            </div>
          )}

          {events.map((event, index) => {
            const Icon = getEventIcon(event.type);
            const color = getEventColor(event.type);
            const timestamp = event.timestamp
              ? new Date(event.timestamp).toLocaleTimeString()
              : '';
            const component = event.type === 'tool_call' ? '[TOOL_EXECUTION]'
              : event.type === 'tool_result' ? '[TOOL_RESULT]'
              : event.type === 'execution_error' ? '[EXECUTION_ERROR]'
              : event.type === 'llm_step' ? '[LLM_STEP]'
              : event.type === 'planning_step' ? '[PLANNER]'
              : event.type === 'goal_achieved' ? '[GOAL]'
              : event.type === 'model_routing' ? '[ROUTER]'
              : '[SYSTEM]';
            const message = event.step || event.content || event.error || event.type;

            return (
              <div key={`${event.timestamp}-${index}`} className="relative pl-8 pb-8 group">
                {index !== events.length - 1 && (
                  <div className="absolute left-[11px] top-6 bottom-0 w-[1px] bg-border/40 group-hover:bg-border transition-colors duration-300" />
                )}

                <div className="absolute left-0 top-[6px] w-[23px] h-[23px] bg-bg-base border border-border rounded-full flex items-center justify-center">
                  <Icon className={`w-3 h-3 ${color.replace('bg-', 'text-')}`} />
                </div>

                <div className="bg-transparent hover:bg-bg-surface/50 p-3 -mt-3 rounded-lg transition-colors duration-200 border border-transparent hover:border-border/50">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-xs font-mono font-medium text-text-faint">
                      {timestamp}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
                      {component}
                    </span>
                  </div>
                  <p className="text-[15px] font-normal leading-relaxed text-text-primary">
                    {typeof message === 'string' ? message : JSON.stringify(message)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
