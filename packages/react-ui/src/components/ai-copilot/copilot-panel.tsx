// copilot-panel.tsx
import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Check, X, Lightbulb, Bug, Zap } from 'lucide-react';
import { AIModel, DEFAULT_MODEL } from './models.config';
import { ModelPicker } from './model-picker';
import { ByokModal } from './byok-modal';
import { UserAvatar } from '@/components/ui/user-avatar';
import './copilot-panel.css';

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

interface CopilotPanelProps {
  messages: ChatMessage[];
  todos: Todo[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
  onAcceptUpdate: (msg: ChatMessage) => void;
  onRejectUpdate: (msg: ChatMessage) => void;
  userPlan: 'free' | 'pro' | 'enterprise';
  onUpgradeClick: () => void;
  selectedModel: AIModel;
  onModelChange: (model: AIModel) => void;
  customApiKey: string;
  onCustomApiKeyChange: (key: string) => void;
  mode: 'auto' | 'agent';
  onModeChange: (mode: 'auto' | 'agent') => void;
  user?: any; // To pass in the currently authenticated user
}

export const CopilotPanel: React.FC<CopilotPanelProps> = ({
  messages,
  todos,
  isLoading,
  onSendMessage,
  onClearChat,
  onAcceptUpdate,
  onRejectUpdate,
  userPlan,
  onUpgradeClick,
  selectedModel,
  onModelChange,
  customApiKey,
  onCustomApiKeyChange,
  mode,
  onModeChange,
  user
}) => {
  const [inputText, setInputText] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const [modelPickerOpen, setModelPickerOpen] = useState(false);
  const [byokOpen, setByokOpen] = useState(false);
  const [todosExpanded, setTodosExpanded] = useState(true);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const suggestions = [
    'Add a new Slack action',
    'What does this flow do?',
    'Fix the error in my Gmail trigger',
    'Generate a workflow for Stripe payments'
  ];

  const completedTodos = todos.filter(t => t.status === 'done').length;
  const isStreaming = messages.some(m => m.isStreaming);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading, todos]);

  const handleSend = () => {
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText);
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = '42px';
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = '0px';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = Math.min(scrollHeight, 150) + 'px';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getToolLabel = (name: string) => {
    switch (name) {
      case 'add_node': return 'Adding node...';
      case 'connect_nodes': return 'Connecting nodes...';
      case 'remove_node': return 'Removing node...';
      case 'update_node': return 'Configuring node...';
      default: return name;
    }
  };

  return (
    <div className="copilot-panel">
      
      {/* Header */}
      <div className="copilot-header">
        <div className="copilot-header__left">
          <div className="copilot-avatar">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" 
                stroke="#6366f1" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <span className="copilot-name">Neotrix Copilot</span>
            <span className={`copilot-status ${!isLoading ? 'status-active' : ''}`}>
              {isLoading ? '● thinking...' : '● ready'}
            </span>
          </div>
        </div>
        <div className="copilot-header__actions">
          <button className="icon-btn" onClick={onClearChat} title="Clear chat">
            <svg viewBox="0 0 16 16" fill="none">
              <path d="M2 4h12M5 4V3h6v1M3 4l1 9h8l1-9" stroke="currentColor" strokeWidth="1.3"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Chat messages */}
      <div className="chat-messages" ref={chatContainerRef}>
        
        {messages.length === 0 && (
          <div className="chat-empty">
            <div className="chat-empty__icon"><Sparkles style={{width:20,height:20}} /></div>
            <p className="chat-empty__title">Neotrix Copilot</p>
            <p className="chat-empty__subtitle">Describe what you want to automate, ask questions about your workflow, or tell me to add, remove, or change any step.</p>
            <div className="chat-suggestions">
              {suggestions.map((s, i) => (
                <button key={i} className="suggestion-chip" onClick={() => onSendMessage(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`chat-message ${msg.role === 'user' ? 'chat-message--user' : 'chat-message--assistant'}`}>
            
            {msg.role === 'user' ? (
              <div className="message-user">
                {user ? (
                   <div style={{ flexShrink: 0 }}>
                     <UserAvatar name={`${user.firstName} ${user.lastName}`} email={user.email} size={26} disableTooltip={true} />
                   </div>
                ) : (
                   <div className="message-user__avatar">ME</div>
                )}
                <div className="message-user__bubble">{msg.content}</div>
              </div>
            ) : (
              <div className="message-assistant">
                {/* Tool calls */}
                {msg.toolCalls && msg.toolCalls.length > 0 && (
                  <div className="tool-calls">
                    {msg.toolCalls.map(tool => (
                      <div key={tool.id} className={`tool-call tool-call--${tool.status}`}>
                        <span className="tool-call__icon">
                          {tool.status === 'running' && <span className="spinner-sm"></span>}
                          {tool.status === 'done' && <Check style={{width:12,height:12}} />}
                          {tool.status === 'error' && <X style={{width:12,height:12}} />}
                        </span>
                        <span className="tool-call__name">{getToolLabel(tool.name)}</span>
                        {tool.duration && <span className="tool-call__duration">{tool.duration}ms</span>}
                      </div>
                    ))}
                  </div>
                )}

                {/* Message text */}
                <div className="message-assistant__content">
                  <span>{msg.content}</span>
                  {msg.isStreaming && <span className="cursor-blink">▋</span>}
                </div>

                {/* Workflow update actions */}
                {msg.workflowUpdate && (
                  <div className="message-actions">
                    <button className="msg-action-btn msg-action-btn--accept" onClick={() => onAcceptUpdate(msg)}>
                      <Check style={{width:12,height:12,display:'inline',verticalAlign:'middle',marginRight:4}} /> Apply changes
                    </button>
                    <button className="msg-action-btn msg-action-btn--reject" onClick={() => onRejectUpdate(msg)}>
                      <X style={{width:12,height:12,display:'inline',verticalAlign:'middle',marginRight:4}} /> Reject
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {isLoading && !isStreaming && (
          <div className="typing-indicator">
            <span></span><span></span><span></span>
          </div>
        )}

      </div>

      {/* Todo tracker */}
      {todos.length > 0 && (
        <div className="todo-tracker">
          <div className="todo-tracker__header" onClick={() => setTodosExpanded(!todosExpanded)}>
            <div className="todo-tracker__progress">
              <div className="todo-progress-bar">
                <div className="todo-progress-fill" style={{ width: `${(completedTodos / todos.length) * 100}%` }}></div>
              </div>
              <span className="todo-tracker__label">
                Completing {completedTodos}/{todos.length} steps
              </span>
            </div>
            <svg className={`todo-chevron ${todosExpanded ? 'expanded' : ''}`} viewBox="0 0 16 16" fill="none">
              <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          </div>
          {todosExpanded && (
            <div className="todo-list">
              {todos.map(todo => (
                <div key={todo.id} className={`todo-item todo-item--${todo.status}`}>
                  <span className="todo-icon">
                    {todo.status === 'pending' && <span className="todo-dot"></span>}
                    {todo.status === 'active' && <span className="spinner-xs"></span>}
                    {todo.status === 'done' && <Check style={{width:12,height:12}} />}
                    {todo.status === 'error' && <X style={{width:12,height:12}} />}
                  </span>
                  <span className="todo-text">{todo.text}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Input area */}
      <div className="copilot-input-area">
        <div className="quick-actions">
          <button className="quick-action-chip" onClick={() => onSendMessage('Explain this workflow')}>
             <span className="qa-icon"><Lightbulb style={{width:14,height:14}} /></span> Explain
          </button>
          <button className="quick-action-chip" onClick={() => onSendMessage('Debug recent error')}>
             <span className="qa-icon"><Bug style={{width:14,height:14}} /></span> Debug
          </button>
          <button className="quick-action-chip" onClick={() => onSendMessage('Add Slack notification')}>
             <span className="qa-icon"><Zap style={{width:14,height:14}} /></span> Add Step
          </button>
        </div>

        <div className={`copilot-input-wrapper ${inputFocused ? 'focused' : ''}`}>
          <textarea 
            ref={textareaRef}
            className="copilot-textarea scrollbar-hide"
            value={inputText}
            onChange={handleInput}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Copilot anything..."
            rows={1}
            disabled={isLoading}
          />
          <div className="input-actions">
            <button className="input-attach-btn" title="Attach file">
              <svg viewBox="0 0 16 16" fill="none">
                <path d="M14 8.5L7.5 15 3 10.5l7-7 4 4-5 5-2-2" stroke="currentColor" strokeWidth="1.3"/>
              </svg>
            </button>
            <button 
              className={`input-send-btn ${inputText.trim() ? 'active' : ''}`}
              onClick={handleSend}
              disabled={!inputText.trim() || isLoading}
            >
              {!isLoading ? (
                <svg viewBox="0 0 16 16" fill="none">
                  <path d="M14 2L2 7l5 5 7-10zM7 12l2 2 1-4" stroke="currentColor" strokeWidth="1.3"/>
                </svg>
              ) : (
                <span className="spinner-xs"></span>
              )}
            </button>
          </div>
        </div>
        
        {/* Bottom toolbar */}
        <div className="input-toolbar">
          
          <div className="mode-selector">
            <button className={`mode-btn ${mode === 'agent' ? 'active' : ''}`} onClick={() => onModeChange('agent')}>
              <svg viewBox="0 0 12 12" fill="none" className="mode-icon">
                <circle cx="6" cy="6" r="4" stroke="currentColor" strokeWidth="1.3"/>
                <circle cx="6" cy="6" r="1.5" fill="currentColor"/>
              </svg>
              Agent
            </button>
            <button className={`mode-btn ${mode === 'auto' ? 'active' : ''}`} onClick={() => onModeChange('auto')}>
              <svg viewBox="0 0 12 12" fill="none" className="mode-icon">
                <path d="M6 2v2M6 8v2M2 6h2M8 6h2M3.5 3.5l1.5 1.5M7 7l1.5 1.5" stroke="currentColor" strokeWidth="1.3"/>
              </svg>
              Auto
            </button>
          </div>

          <div 
            className={`model-selector ${modelPickerOpen ? 'open' : ''}`} 
            onClick={() => setModelPickerOpen(!modelPickerOpen)}
          >
            <div className="model-selected">
              <div className="model-dot" style={{ background: selectedModel?.color || '#6366f1' }}></div>
              <span className="model-name">{selectedModel?.displayName || 'Auto'}</span>
              <svg viewBox="0 0 10 10" fill="none" className="model-chevron">
                <path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.3"/>
              </svg>
            </div>
          </div>

        </div>
      </div>

      {/* External Portals / Modals */}
      {modelPickerOpen && (
        <ModelPicker
          currentModel={selectedModel}
          userPlan={userPlan}
          hasCustomKey={!!customApiKey}
          onModelSelected={onModelChange}
          onClose={() => setModelPickerOpen(false)}
          onOpenByok={() => setByokOpen(true)}
          onUpgradeClick={onUpgradeClick}
        />
      )}

      <ByokModal 
        isOpen={byokOpen}
        initialKey={customApiKey}
        onClose={() => setByokOpen(false)}
        onSave={onCustomApiKeyChange}
      />

    </div>
  );
};
