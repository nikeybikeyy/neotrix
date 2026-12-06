import { createParser } from 'eventsource-parser';
import { API_URL } from '@/lib/api';
import { authenticationSession } from '@/lib/authentication-session';

export interface ChatStreamToken {
  type: 'token';
  content: string;
}

export interface ChatStreamSessionInfo {
  type: 'session_info';
  sessionId: string;
  userMessageId: string;
}

export type ChatStreamEvent = ChatStreamToken | ChatStreamSessionInfo;

export const neotrixApi = {
  sendMessageStream: async ({
    content,
    sessionId,
    flowId,
    onEvent,
    onError,
  }: {
    content: string;
    sessionId?: string;
    flowId?: string;
    onEvent: (event: ChatStreamEvent) => void;
    onError: (error: any) => void;
  }) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout

    try {
      const response = await fetch(`${API_URL}/v1/neotrix/chat/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authenticationSession.getToken()}`,
        },
        body: JSON.stringify({
          content,
          sessionId,
          flowId,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Failed to send message: ${response.statusText}`);
      }

      if (!response.body) {
        throw new Error('No response body');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      
      const parser = createParser({
        onEvent: (event) => {
          if (event.data) {
            try {
              if (event.data === '[DONE]') {
                return;
              }
              const data = JSON.parse(event.data);
              onEvent(data as ChatStreamEvent);
            } catch (e) {
              console.error('Error parsing SSE event:', e);
            }
          }
        }
      });

      let activityCheckInterval: any;
      try {
        let lastActivity = Date.now();
        activityCheckInterval = setInterval(() => {
          if (Date.now() - lastActivity > 15000) { // 15s inactivity timeout
            controller.abort();
          }
        }, 1000);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          lastActivity = Date.now();
          parser.feed(decoder.decode(value));
        }
      } finally {
        if (activityCheckInterval) clearInterval(activityCheckInterval);
        reader.releaseLock();
      }
    } catch (error) {
      console.error('Stream error:', error);
      onError(error);
    } finally {
      clearTimeout(timeoutId);
    }
  },
};
