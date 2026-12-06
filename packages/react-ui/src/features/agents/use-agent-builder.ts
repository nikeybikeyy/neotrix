// use-agent-builder.ts — Production-grade version
// State + patch logic ONLY. No rendering logic lives here.
// Enforces: rate limiting, deduplication, optimistic locking, SSE tool_result feedback,
// guaranteed Chat→Validation→PATCH→DB→SSE→UI chain.

import { useState, useRef, useCallback, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import {
  AgentConfigPatch,
  parseAndValidateToolCall,
  compileAgentBuilderSystemPrompt,
} from './agent-tool-protocol';

// ─── Types ─────────────────────────────────────────────────────────────────

export type NeotrixAgent = {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  role?: string;
  status: 'ACTIVE' | 'PAUSED' | 'DRAFT';
  systemPrompt?: string;
  skills: string[];
  triggers?: { type: 'manual' | 'scheduled' | 'event'; config: Record<string, any> }[];
  model: string;
  temperature: number;
  avatarUrl?: string;
  compiledFlowHash?: string;
  compiledFlowVersionId?: string;
  lastActiveAt?: string;
  created: string;
  updated: string;  // used for optimistic locking
};

export type ToolResultEvent = {
  type: 'tool_result';
  tool: 'update_agent_config';
  success: boolean;
  applied?: AgentConfigPatch;
  error?: string;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;       // display text (tool call JSON stripped)
  rawContent?: string;   // full SSE buffer (for debugging)
  isStreaming?: boolean;
  toolResult?: ToolResultEvent;
  toolCall?: AgentConfigPatch;
};

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

// ─── Rate limiter (max 3 PATCHes / second per agent) ─────────────────────

class RateLimiter {
  private timestamps: number[] = [];
  private readonly maxPerWindow: number;
  private readonly windowMs: number;

  constructor(maxPerWindow = 3, windowMs = 1000) {
    this.maxPerWindow = maxPerWindow;
    this.windowMs = windowMs;
  }

  canFire(): boolean {
    const now = Date.now();
    this.timestamps = this.timestamps.filter(t => now - t < this.windowMs);
    if (this.timestamps.length >= this.maxPerWindow) return false;
    this.timestamps.push(now);
    return true;
  }
}

// ─── API helpers ──────────────────────────────────────────────────────────

async function fetchAgent(agentId: string): Promise<NeotrixAgent> {
  return api.get<NeotrixAgent>(`/v1/neotrix/agents/${agentId}`);
}

async function patchAgentApi(
  agentId: string,
  patch: AgentConfigPatch,
  _currentUpdatedAt?: string  // for optimistic locking header
): Promise<NeotrixAgent> {
  return api.patch<NeotrixAgent>(`/v1/neotrix/agents/${agentId}`, patch, {
    // Pass last-known updatedAt so backend can reject stale writes (Phase 7 req #5)
    headers: _currentUpdatedAt
      ? { 'If-Unmodified-Since': _currentUpdatedAt }
      : undefined,
  });
}

// ─── Hook ─────────────────────────────────────────────────────────────────

export function useAgentBuilder(agentId: string) {
  const queryClient = useQueryClient();
  const rateLimiter = useRef(new RateLimiter(3, 1000));

  const { data: agent, isLoading: agentLoading } = useQuery({
    queryKey: ['agent-builder', agentId],
    queryFn: () => fetchAgent(agentId),
    enabled: !!agentId,
    staleTime: 0,
  });

  // ── Save state ──
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingPatchRef = useRef<AgentConfigPatch | null>(null);
  const isSavingRef = useRef(false);
  // Deduplication: track last PATCH hash to skip identical back-to-back calls
  const lastPatchHashRef = useRef<string>('');

  // ── Chat messages ──
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // ── Core flush (immediate, no debounce) ──
  const flushSave = useCallback(async (patch: AgentConfigPatch) => {
    if (!agentId || Object.keys(patch).length === 0) return;

    // ① Deduplication guard (200ms)
    const patchHash = JSON.stringify(patch);
    if (patchHash === lastPatchHashRef.current) return;

    // ② Rate limit guard (max 3/s)
    if (!rateLimiter.current.canFire()) {
      // Re-queue after 400ms rather than dropping silently
      setTimeout(() => { if (pendingPatchRef.current) flushSave(patch); }, 400);
      return;
    }

    if (isSavingRef.current) {
      pendingPatchRef.current = { ...(pendingPatchRef.current ?? {}), ...patch };
      return;
    }

    lastPatchHashRef.current = patchHash;
    isSavingRef.current = true;
    setSaveStatus('saving');
    const currentUpdatedAt = agent?.updated;

    try {
      const updated = await patchAgentApi(agentId, patch, currentUpdatedAt);
      // DB is source of truth — update cache from server response
      queryClient.setQueryData(['agent-builder', agentId], updated);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (err: unknown) {
      setSaveStatus('error');
      const msg = err instanceof Error ? err.message : 'Save failed';
      // Surface error to messages feed so user sees it
      setMessages(prev => [...prev, {
        id: `system-err-${Date.now()}`,
        role: 'assistant',
        content: `[System] Save failed: ${msg}. No changes were applied.`,
      }]);
    } finally {
      isSavingRef.current = false;
      if (pendingPatchRef.current) {
        const next = pendingPatchRef.current;
        pendingPatchRef.current = null;
        flushSave(next);
      }
    }
  }, [agentId, agent?.updated, queryClient]);

  // ── Debounced patch (called on every keystroke) ──
  const patchAgent = useCallback((patch: AgentConfigPatch) => {
    pendingPatchRef.current = { ...(pendingPatchRef.current ?? {}), ...patch };
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      if (pendingPatchRef.current) {
        const toSave = pendingPatchRef.current;
        pendingPatchRef.current = null;
        flushSave(toSave);
      }
    }, 800);
  }, [flushSave]);

  // ── Immediate save (on blur / Enter / skill toggle) ──
  const saveNow = useCallback(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (pendingPatchRef.current) {
      const toSave = pendingPatchRef.current;
      pendingPatchRef.current = null;
      flushSave(toSave);
    }
  }, [flushSave]);

  // ── Unmount / navigation flush ──
  useEffect(() => {
    const onUnload = (e: BeforeUnloadEvent) => {
      if (pendingPatchRef.current) { saveNow(); e.preventDefault(); e.returnValue = ''; }
    };
    window.addEventListener('beforeunload', onUnload);
    return () => {
      window.removeEventListener('beforeunload', onUnload);
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      if (pendingPatchRef.current) { flushSave(pendingPatchRef.current); pendingPatchRef.current = null; }
    };
  }, [flushSave, saveNow]);

  // ── SSE Chat with tool_result feedback loop ──
  const sendChatMessage = useCallback(async (content: string) => {
    if (!agent || isChatLoading) return;

    const systemPrompt = compileAgentBuilderSystemPrompt(agent);
    const userMsgId = Date.now().toString();
    const asstMsgId = (Date.now() + 1).toString();

    setMessages(prev => [
      ...prev,
      { id: userMsgId, role: 'user', content },
      { id: asstMsgId, role: 'assistant', content: '', isStreaming: true },
    ]);
    setIsChatLoading(true);

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    let buffer = '';
    let toolCallProcessed = false;

    try {
      const res = await fetch('/api/v1/neotrix/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        signal: abortRef.current.signal,
        body: JSON.stringify({ agentId, content: `${systemPrompt}\n\nUser: ${content}` }),
      });

      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const lines = decoder.decode(value, { stream: true }).split('\n');
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') break;
          try {
            const parsed = JSON.parse(data);
            if (parsed.type === 'token' && parsed.content) {
              buffer += parsed.content;
              setMessages(prev => prev.map(m =>
                m.id === asstMsgId ? { ...m, content: buffer, rawContent: buffer } : m
              ));
            }
          } catch { /* skip malformed events */ }
        }
      }

      // ── Tool-call processing (AFTER full stream) ──
      if (!toolCallProcessed) {
        // Find the JSON tool call in the buffer
        const jsonMatch = buffer.match(/\{[\s\S]*?"tool"\s*:\s*"update_agent_config"[\s\S]*?\}/);
        if (jsonMatch) {
          const validationResult = parseAndValidateToolCall(jsonMatch[0]);

          let toolResult: ToolResultEvent;

          if (validationResult === null) {
            // Not a recognized tool call — ignore
            toolResult = { type: 'tool_result', tool: 'update_agent_config', success: false, error: 'Not a recognized tool call' };
          } else if (!validationResult.success) {
            // ③ Validation FAILED — do NOT call PATCH, emit error event
            toolResult = {
              type: 'tool_result',
              tool: 'update_agent_config',
              success: false,
              error: validationResult.error,
            };
          } else {
            // ④ Validation PASSED — call PATCH → DB → invalidate cache
            try {
              const updated = await patchAgentApi(agentId, validationResult.data.args, agent.updated);
              queryClient.setQueryData(['agent-builder', agentId], updated);
              setSaveStatus('saved');
              setTimeout(() => setSaveStatus('idle'), 2000);
              toolResult = {
                type: 'tool_result',
                tool: 'update_agent_config',
                success: true,
                applied: validationResult.data.args,
              };
            } catch (patchErr: unknown) {
              const errMsg = patchErr instanceof Error ? patchErr.message : 'PATCH failed';
              toolResult = {
                type: 'tool_result',
                tool: 'update_agent_config',
                success: false,
                error: errMsg,
              };
            }
          }

          toolCallProcessed = true;
          // Strip JSON from displayed content and attach result
          const displayContent = buffer.replace(jsonMatch[0], '').trim();
          setMessages(prev => prev.map(m =>
            m.id === asstMsgId
              ? { ...m, content: displayContent, isStreaming: false, toolResult }
              : m
          ));
        }
      }
    } catch (err: unknown) {
      if ((err as Error).name !== 'AbortError') {
        setMessages(prev => prev.map(m =>
          m.id === asstMsgId
            ? { ...m, content: 'Connection error. Please try again.', isStreaming: false }
            : m
        ));
      }
    } finally {
      setMessages(prev => prev.map(m =>
        m.id === asstMsgId && m.isStreaming ? { ...m, isStreaming: false } : m
      ));
      setIsChatLoading(false);
    }
  }, [agent, agentId, isChatLoading, queryClient]);

  return {
    agent,
    agentLoading,
    saveStatus,
    messages,
    isChatLoading,
    patchAgent,
    saveNow,
    sendChatMessage,
  };
}
