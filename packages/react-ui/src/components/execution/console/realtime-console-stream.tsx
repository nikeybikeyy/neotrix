import { useEffect, useState, createContext, useContext, useCallback, useRef, type ReactNode } from 'react';

export interface StreamEvent {
  type: string;
  runId?: string;
  timestamp?: string;
  [key: string]: unknown;
}

export interface ConsoleState {
  connected: boolean;
  events: StreamEvent[];
  error: string | null;
}

const defaultState: ConsoleState = {
  connected: false,
  events: [],
  error: null,
};

interface ConsoleStreamContextValue extends ConsoleState {
  workspaceId: string | null;
}

const ConsoleStreamContext = createContext<ConsoleStreamContextValue>({
  ...defaultState,
  workspaceId: null,
});

export const useConsoleStream = () => useContext(ConsoleStreamContext);

interface ConsoleStreamProviderProps {
  workspaceId: string;
  children: ReactNode;
}

export function ConsoleStreamProvider({ workspaceId, children }: ConsoleStreamProviderProps) {
  const [state, setState] = useState<ConsoleState>(defaultState);
  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!workspaceId) return;

    const url = `/api/neotrix/stream?workspaceId=${encodeURIComponent(workspaceId)}`;
    const es = new EventSource(url);
    esRef.current = es;

    es.onopen = () => {
      setState(prev => ({ ...prev, connected: true, error: null }));
    };

    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data) as StreamEvent;
        setState(prev => ({
          ...prev,
          events: [...prev.events.slice(-500), data],
        }));
      } catch {
      }
    };

    es.onerror = () => {
      setState(prev => ({
        ...prev,
        connected: false,
        error: 'SSE connection lost, retrying...',
      }));
    };

    return () => {
      es.close();
      esRef.current = null;
      setState(defaultState);
    };
  }, [workspaceId]);

  return (
    <ConsoleStreamContext.Provider value={{ ...state, workspaceId }}>
      {children}
    </ConsoleStreamContext.Provider>
  );
}
