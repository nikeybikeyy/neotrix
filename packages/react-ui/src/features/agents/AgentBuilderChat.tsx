// src/features/agents/AgentBuilderChat.tsx
// Left pane of the Super Agent Builder.
// Real SSE streaming chat wired to POST /api/v1/neotrix/chat/message with agentId.
// Detects structured tool call responses and surfaces them visually.

import React, { useRef, useEffect, useState } from 'react';
import { Bot, User, Send, Loader2, Zap, CheckCircle2 } from 'lucide-react';
import { ChatMessage } from './use-agent-builder';
import { AgentConfigPatch } from './agent-tool-protocol';
import { getSkillBySlug } from './agent-skills-registry';

type AgentBuilderChatProps = {
  agentName: string;
  messages: ChatMessage[];
  isChatLoading: boolean;
  onSendMessage: (content: string) => void;
};

function ToolCallBadge({ args }: { args: AgentConfigPatch }) {
  const changes = Object.entries(args).map(([key, value]) => {
    let display = '';
    if (key === 'skills' && Array.isArray(value)) {
      display = (value as string[]).map(s => getSkillBySlug(s)?.displayName ?? s).join(', ');
    } else {
      display = String(value);
    }
    return { key, display };
  });

  return (
    <div className="mt-3 rounded-xl border border-secondary/30 bg-secondary/10 px-4 py-3 backdrop-blur-sm shadow-sm">
      <div className="flex items-center gap-1.5 mb-2">
        <Zap size={14} className="text-secondary" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-secondary font-space">
          Config Applied to Backend
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        {changes.map(({ key, display }) => (
          <div key={key} className="flex items-start gap-2 text-xs text-foreground/80 font-space">
            <CheckCircle2 size={13} className="shrink-0 mt-0.5 text-secondary" />
            <span className="font-bold capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
            <span className="opacity-75 break-words">{display}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user';

  // Strip the tool call JSON from displayable content
  const displayContent = msg.content.replace(
    /\{[\s\S]*?"tool":\s*"update_agent_config"[\s\S]*?\}/g,
    ''
  ).trim();

  return (
    <div className={`flex gap-3 w-full ${isUser ? 'flex-row-reverse' : ''} group`}>
      {/* Avatar */}
      <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center shadow-inner ${
        isUser
          ? 'bg-primary text-white'
          : 'bg-card border border-border/60 text-foreground'
      }`}>
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>

      {/* Bubble */}
      <div className={`flex-1 max-w-[85%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={`rounded-2xl px-4 py-3 text-[13px] leading-relaxed font-space shadow-sm transition-all duration-200 group-hover:shadow-md ${
          isUser
            ? 'bg-primary text-primary-foreground rounded-tr-sm'
            : 'bg-card text-card-foreground rounded-tl-sm border border-border/40'
        }`}>
          {displayContent || (msg.isStreaming ? (
            <span className="inline-flex items-center h-5 gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:0ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:150ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:300ms]" />
            </span>
          ) : '...')}
          {msg.isStreaming && displayContent && (
            <span className="ml-1 inline-block w-4 h-4 bg-primary rounded-full animate-pulse align-text-bottom opacity-50" />
          )}
        </div>
        {msg.toolCall && <ToolCallBadge args={msg.toolCall} />}
      </div>
    </div>
  );
}

export function AgentBuilderChat({
  agentName,
  messages,
  isChatLoading,
  onSendMessage,
}: AgentBuilderChatProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isChatLoading) return;
    onSendMessage(trimmed);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-background relative">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border/40 bg-black/20 backdrop-blur-md absolute top-0 w-full z-20">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
            <div className="absolute top-0 left-0 w-2.5 h-2.5 rounded-full bg-primary animate-ping opacity-50" />
          </div>
          <span className="text-sm font-black text-foreground font-syne tracking-tight">Configuration Assistant</span>
        </div>
        <p className="text-xs text-muted-foreground font-space mt-1 leading-relaxed">
          Tell me how to configure <span className="text-foreground font-bold">{agentName}</span>. I'll apply changes in real-time.
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 pt-24 pb-20 space-y-6 custom-scrollbar z-10 w-full">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-5 py-12">
            <div className="relative w-16 h-16 rounded-2xl bg-card border border-white/5 flex items-center justify-center shadow-lg">
              <div className="absolute inset-0 bg-primary/10 rounded-2xl blur-xl" />
              <Bot size={28} className="text-primary z-10" />
            </div>
            <div className="max-w-[280px]">
              <p className="text-sm font-bold text-foreground font-syne">Configure your agent via chat</p>
              <p className="text-xs text-muted-foreground font-space mt-2 leading-relaxed">
                Try: "Set this agent's role to Sales Manager" or "Enable Gmail and Slack"
              </p>
            </div>
          </div>
        )}
        {messages.map(msg => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-5 py-4 border-t border-border/40 bg-black/40 backdrop-blur-xl absolute bottom-0 w-full z-20">
        <div className="flex items-end gap-2 bg-card rounded-xl border border-border/50 focus-within:border-primary/50 transition-colors px-3 py-2.5 shadow-inner">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe changes... (e.g. 'Make this a support agent')"
            rows={1}
            className="flex-1 bg-transparent text-sm font-space text-foreground placeholder:text-muted-foreground/50 resize-none outline-none max-h-32 custom-scrollbar py-0.5"
            style={{ minHeight: '24px' }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isChatLoading}
            className="shrink-0 w-8 h-8 rounded-lg bg-primary hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground flex items-center justify-center transition-all cursor-pointer shadow-md text-primary-foreground"
          >
            {isChatLoading
              ? <Loader2 size={16} className="animate-spin" />
              : <Send size={15} className="ml-0.5" />}
          </button>
        </div>
        <p className="text-[10px] text-muted-foreground/60 font-space mt-2 px-1 text-center tracking-wide">
          Enter to send • Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
