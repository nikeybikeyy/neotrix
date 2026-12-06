/**
 * ═══════════════════════════════════════════════════════════════
 * 🔌 PHASE 5: ELITE REAL-TIME AGENT RUN HOOK
 * ═══════════════════════════════════════════════════════════════
 * 
 * Replaces HTTP polling with a native WebSocket subscription.
 * When an agent execution starts, this hook subscribes to the
 * Redis-backed PubSub channel via Socket.io rooms and pushes
 * live execution events (node progress, tokens, errors) directly
 * into React state — zero latency, zero wasted bandwidth.
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import { useSocket } from '@/components/socket-provider';

export interface RunEvent {
  type: 'node_start' | 'node_complete' | 'token' | 'tool_call' | 'final_output' | 'execution_error';
  nodeId?: string;
  content?: string;
  data?: any;
  timestamp?: string;
}

interface UseAgentRunSocketOptions {
  /** The BullMQ run ID to subscribe to */
  runId: string | null;
  /** Called on every execution event */
  onEvent?: (event: RunEvent) => void;
  /** Called when execution completes */
  onComplete?: (event: RunEvent) => void;
  /** Called when execution fails */
  onError?: (event: RunEvent) => void;
}

interface UseAgentRunSocketReturn {
  /** All events received so far */
  events: RunEvent[];
  /** Whether we're actively listening */
  isSubscribed: boolean;
  /** Whether the run has completed (success or error) */
  isFinished: boolean;
  /** Accumulated token content from streaming */
  streamedContent: string;
  /** Manually unsubscribe */
  unsubscribe: () => void;
}

export function useAgentRunSocket({
  runId,
  onEvent,
  onComplete,
  onError,
}: UseAgentRunSocketOptions): UseAgentRunSocketReturn {
  const socket = useSocket();
  const [events, setEvents] = useState<RunEvent[]>([]);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [streamedContent, setStreamedContent] = useState('');
  const onEventRef = useRef(onEvent);
  const onCompleteRef = useRef(onComplete);
  const onErrorRef = useRef(onError);

  // Keep refs in sync without re-subscribing
  onEventRef.current = onEvent;
  onCompleteRef.current = onComplete;
  onErrorRef.current = onError;

  const unsubscribe = useCallback(() => {
    if (runId && socket.connected) {
      socket.emit('unsubscribe_run', runId);
    }
    setIsSubscribed(false);
  }, [runId, socket]);

  useEffect(() => {
    if (!runId || !socket.connected) return;

    // Reset state for new run
    setEvents([]);
    setStreamedContent('');
    setIsFinished(false);

    // Subscribe to the execution room
    socket.emit('subscribe_run', runId);
    setIsSubscribed(true);

    const handleRunEvent = (event: RunEvent) => {
      setEvents((prev) => [...prev, event]);
      onEventRef.current?.(event);

      // Accumulate streaming tokens
      if (event.type === 'token' && event.content) {
        setStreamedContent((prev) => prev + event.content);
      }

      // Terminal states
      if (event.type === 'final_output') {
        setIsFinished(true);
        setIsSubscribed(false);
        onCompleteRef.current?.(event);
      }
      if (event.type === 'execution_error') {
        setIsFinished(true);
        setIsSubscribed(false);
        onErrorRef.current?.(event);
      }
    };

    socket.on('run_event', handleRunEvent);

    return () => {
      socket.off('run_event', handleRunEvent);
      if (socket.connected) {
        socket.emit('unsubscribe_run', runId);
      }
      setIsSubscribed(false);
    };
  }, [runId, socket]);

  return {
    events,
    isSubscribed,
    isFinished,
    streamedContent,
    unsubscribe,
  };
}
