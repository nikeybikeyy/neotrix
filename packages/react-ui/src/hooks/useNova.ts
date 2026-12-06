import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useState, useCallback } from 'react';

export interface NovaMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
}

export interface AgentExecutionStep {
  id: string;
  type: 'trigger' | 'ai' | 'action';
  label: string;
  integration: string | null;
  description: string;
}

export interface ExtractedAgentConfig {
  name: string;
  role: string;
  skills: string[];
  systemPrompt: string;
  executionSteps: AgentExecutionStep[];
}

export function useNova() {
  const [extractedConfig, setExtractedConfig] = useState<ExtractedAgentConfig | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);

  const messageMutation = useMutation({
    mutationFn: async ({ message, history }: { message: string; history: NovaMessage[] }) => {
      // Don't include system messages in the recruit endpoint call if it adds it internally, 
      // but the UI currently only passes user/assistant messages down anyway.
      return api.post<NovaMessage>('/v1/neotrix/recruit/message', { message, history: history.filter(m => m.role !== 'system') });
    },
  });

  const extractConfig = useCallback(async (messages: NovaMessage[]) => {
    setIsExtracting(true);
    try {
      const res = await api.post<{ success: boolean; config: ExtractedAgentConfig }>('/v1/neotrix/recruit/extract-config', {
        messages: messages.filter(m => m.role !== 'system')
      });
      if (res.success && res.config) {
        setExtractedConfig(res.config);
      }
    } catch (e) {
      console.error('Config extraction failed', e);
    } finally {
      setIsExtracting(false);
    }
  }, []);

  return {
    sendMessage: messageMutation.mutateAsync,
    isTyping: messageMutation.isPending,
    error: messageMutation.error,
    extractConfig,
    extractedConfig,
    isExtracting
  };
}
