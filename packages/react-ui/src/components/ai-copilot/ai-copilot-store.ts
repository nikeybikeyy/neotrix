import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { nanoid } from 'nanoid';
import { AIModel, DEFAULT_MODEL, MODELS } from './models.config';

export interface ToolCall {
  id: string;
  name: string;
  status: 'running' | 'done' | 'error';
  input?: any;
  output?: any;
  duration?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  toolCalls?: ToolCall[];
  isStreaming?: boolean;
  tokensUsed?: number;
  workflowUpdate?: any;
}

export interface Todo {
  id: string;
  text: string;
  status: 'pending' | 'active' | 'done' | 'error';
}

export interface CopilotState {
  isOpen: boolean;
  messages: ChatMessage[];
  todos: Todo[];
  sessionId: string | null;
  isBuilding: boolean;
  buildingStatus: string;
  
  // Model & Mode Selection
  selectedModelId: string;
  mode: 'auto' | 'agent';
  
  // Custom API Key (BYOK)
  customOpenRouterKey: string;
  
  // Actions
  toggleSidebar: () => void;
  setIsOpen: (isOpen: boolean) => void;
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'> & Partial<Pick<ChatMessage, 'id'>>) => void;
  updateMessage: (id: string, messageUpdate: Partial<ChatMessage>) => void;
  removeMessage: (id: string) => void;
  
  setIsBuilding: (isBuilding: boolean, status?: string) => void;
  setBuildingStatus: (status: string) => void;
  clearConversation: () => void;
  setSessionId: (sessionId: string | null) => void;
  
  setSelectedModel: (modelId: string) => void;
  setMode: (mode: 'auto' | 'agent') => void;
  setCustomOpenRouterKey: (key: string) => void;
  
  // Todos
  setTodos: (todos: Todo[]) => void;
  updateTodo: (id: string, status: Todo['status']) => void;
}

export const useCopilotStore = create<CopilotState>()(
  persist(
    (set) => ({
      isOpen: false,
      messages: [],
      todos: [],
      sessionId: null,
      isBuilding: false,
      buildingStatus: '',
      
      selectedModelId: DEFAULT_MODEL.id,
      mode: 'auto',
      
      customOpenRouterKey: '',

      toggleSidebar: () => set((state) => ({ isOpen: !state.isOpen })),
      
      setIsOpen: (isOpen) => set({ isOpen }),
      
      addMessage: (msg) => set((state) => ({
        messages: [
          ...state.messages,
          {
            ...msg,
            id: msg.id || nanoid(),
            timestamp: new Date(),
          }
        ]
      })),
      
      updateMessage: (id, messageUpdate) => set((state) => ({
        messages: state.messages.map(m => m.id === id ? { ...m, ...messageUpdate } : m)
      })),

      removeMessage: (id) => set((state) => ({
        messages: state.messages.filter(m => m.id !== id)
      })),

      setIsBuilding: (isBuilding, status) => set((state) => ({ 
        isBuilding, 
        buildingStatus: status || state.buildingStatus 
      })),

      setBuildingStatus: (buildingStatus) => set({ buildingStatus }),
      
      clearConversation: () => set({ 
        messages: [], 
        todos: [],
        sessionId: null,
        isBuilding: false,
        buildingStatus: ''
      }),
      
      setSessionId: (sessionId) => set({ sessionId }),
      
      setSelectedModel: (selectedModelId) => set({ selectedModelId }),

      setMode: (mode) => set({ mode }),

      setCustomOpenRouterKey: (customOpenRouterKey) => set({ customOpenRouterKey }),

      setTodos: (todos) => set({ todos }),

      updateTodo: (id, status) => set((state) => ({
        todos: state.todos.map(t => t.id === id ? { ...t, status } : t)
      })),
    }),
    {
      name: 'neotrix-copilot-storage',
      storage: createJSONStorage(() => localStorage),
      // Only keep settings and user messages
      partialize: (state) => ({ 
        messages: state.messages.filter(m => !m.isStreaming), // don't persist mid-stream state
        sessionId: state.sessionId,
        isOpen: state.isOpen,
        selectedModelId: state.selectedModelId,
        mode: state.mode,
        customOpenRouterKey: state.customOpenRouterKey,
      }),
      // Revive timestamps
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.messages = state.messages.map(m => ({
            ...m,
            timestamp: new Date(m.timestamp)
          }));
        }
      }
    }
  )
);
