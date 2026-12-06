import { useMutation, useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { BotIcon, Send, RotateCcw, User, Paperclip, Sparkles, Terminal, ChevronDown, CheckCircle2, XCircle, Loader2, Zap, Activity, Copy, Mic, Globe, Mail, PhoneCall, Target, MonitorPlay, Briefcase } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { nanoid } from 'nanoid';
import { useEffect, useRef, useState } from 'react';

import { ChatDrawerSource } from '@/app/builder/builder-hooks';
import { LoadingScreen } from '@/components/ui/loading-screen';
import { humanInputApi } from '@/features/forms/lib/human-input-api';
import { cn } from '@/lib/utils';
import {
  ChatUIResponse,
  isNil,
  HumanInputFormResultTypes,
  FlowOperationType,
  StepLocationRelativeToParent,
} from '@neotrix/shared';

import { Messages } from './chat-message-list';
import { neotrixApi } from './lib/neotrix-api';
import { useBuilderStateContext } from '@/app/builder/builder-hooks';

interface ExecutionLog {
  id: string;
  timestamp: Date;
  type: 'request' | 'response' | 'tool_call' | 'error';
  message: string;
  details?: Record<string, unknown>;
}

interface PremiumChatSimulatorProps {
  flowId: string;
  mode: ChatDrawerSource | null;
  messages: Messages;
  onAddMessage: (message: Messages[0]) => void;
  chatSessionId?: string | null;
  onSetSessionId?: (sessionId: string) => void;
  closeChat?: () => void;
  isAssistant?: boolean;
}

export function PremiumChatSimulator({
  flowId,
  mode,
  messages = [],
  onAddMessage,
  chatSessionId,
  onSetSessionId,
  closeChat,
  isAssistant = true, // Default to true as this is the new "Elite" AI Assistant
}: PremiumChatSimulatorProps) {
  const [input, setInput] = useState('');
  const [debugMode, setDebugMode] = useState(false);
  const [executionLogs, setExecutionLogs] = useState<ExecutionLog[]>([]);
  const [executionStatus, setExecutionStatus] = useState<'idle' | 'running' | 'success' | 'failed'>('idle');
  const [latency, setLatency] = useState<number | null>(null);
  const applyOperation = useBuilderStateContext((state) => state.applyOperation);
  const handleAddingOrUpdatingStep = useBuilderStateContext((state) => state.handleAddingOrUpdatingStep);
  const selectedStep = useBuilderStateContext((state) => state.selectedStep);

  const [localStreamingContent, setStateStreamingContent] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);


  const { data: chatUI, isLoading } = useQuery<ChatUIResponse | null, Error>({
    queryKey: ['chat', flowId],
    queryFn: () => humanInputApi.getChatUI(flowId, mode === ChatDrawerSource.TEST_FLOW),
    enabled: !isNil(flowId),
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollLogsToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);
  useEffect(scrollLogsToBottom, [executionLogs]);

  const addLog = (log: Omit<ExecutionLog, 'id' | 'timestamp'>) => {
    setExecutionLogs(prev => [...prev, {
      ...log,
      id: nanoid(),
      timestamp: new Date(),
    }]);
  };

  const executeCommand = (commandStr: string) => {
    try {
      const command = JSON.parse(commandStr);
      addLog({
        type: 'response',
        message: `Executing Agent Command: ${command.action}`,
        details: command,
      });

      if (command.action === 'ADD_STEP') {
        const pieceSelectorItem = {
          name: command.pieceName,
          displayName: command.displayName || command.pieceName,
          logoUrl: `/api/v1/pieces/${command.pieceName}/logo`,
          type: 'PIECE' as const,
          version: 'latest',
        };
        
        handleAddingOrUpdatingStep({
          pieceSelectorItem: pieceSelectorItem as any,
          operation: {
            type: FlowOperationType.ADD_ACTION,
            actionLocation: {
              parentStep: selectedStep || 'trigger',
              stepLocationRelativeToParent: StepLocationRelativeToParent.AFTER,
            }
          },
          overrideSettings: command.settings,
          selectStepAfter: true,
        });
      } else if (command.action === 'UPDATE_STEP') {
          applyOperation({
              type: FlowOperationType.UPDATE_ACTION,
              request: {
                  name: command.stepName,
                  settings: command.settings,
                  displayName: command.displayName,
              }
          } as any);
      }

    } catch (e) {
      console.error('Failed to execute command:', e);
    }
  };

  const { mutate: sendMessage, isPending: isSending } = useMutation({
    mutationFn: async (message: string) => {
      if (!flowId) return null;
      
      const startTime = performance.now();
      setExecutionStatus('running');
      setStateStreamingContent('');

      
      addLog({
        type: 'request',
        message: `Assistant: "${message.substring(0, 50)}${message.length > 50 ? '...' : ''}"`,
        details: { flowId, chatSessionId, message },
      });

      onAddMessage({
        role: 'user',
        textContent: message,
      });

      if (isAssistant) {
        let accumulatedTokens = '';
        await neotrixApi.sendMessageStream({
          content: message,
          sessionId: chatSessionId || undefined,
          onEvent: (event) => {
            if (event.type === 'session_info') {
              if (onSetSessionId && event.sessionId) {
                onSetSessionId(event.sessionId);
              }
            } else if (event.type === 'token') {
              accumulatedTokens += event.content;
              setStateStreamingContent(accumulatedTokens);


              // Basic command detection in stream
              const commandMatch = accumulatedTokens.match(/<<<(.*?)>>>/);
              if (commandMatch && commandMatch[1]) {
                // To avoid multiple executions of the same command in the stream, we can use a set or check if already executed
                // For now, simpler: we only execute on final response or when we see the closing tag
              }
            }
          },
          onError: (err) => {
             throw err;
          }
        });
        
        // Final parsing and execution
        const finalContent = accumulatedTokens;
        const commands = [...finalContent.matchAll(/<<<(.*?)>>>/g)];
        commands.forEach(match => {
          if (match[1]) executeCommand(match[1]);
        });

        const cleanedContent = finalContent.replace(/<<<(.*?)>>>/g, '').trim();
        
        onAddMessage({
          role: 'bot',
          textContent: cleanedContent,
        });

        const endTime = performance.now();
        setLatency(Math.round(endTime - startTime));
        setExecutionStatus('success');
        setStateStreamingContent('');
        return { type: HumanInputFormResultTypes.MARKDOWN, value: cleanedContent };
      } else {
        // Fallback for piece-based chat
        try {
          const result = await humanInputApi.sendMessage({
            flowId,
            chatId: chatSessionId || '',
            message,
            mode: mode === ChatDrawerSource.TEST_FLOW ? 'draft' : 'test',
          });
          
          const endTime = performance.now();
          setLatency(Math.round(endTime - startTime));
          return result;
        } catch (error) {
          addLog({
            type: 'error',
            message: `Request failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          });
          throw error;
        }
      }
    },
    onSuccess: (result) => {
       // isAssistant success is handled inside mutationFn for streaming
       if (!isAssistant && result && 'type' in result) {
        addLog({
          type: 'response',
          message: `Received ${result.type} response`,
          details: result,
        });

        if (result.type === HumanInputFormResultTypes.MARKDOWN) {
          setExecutionStatus('success');
          onAddMessage({
            role: 'bot',
            textContent: result.value,
          });
        }
      }
    },
    onError: (error) => {
      setExecutionStatus('failed');
      addLog({
        type: 'error',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  if (isLoading) return <LoadingScreen />;

  const StatusIcon = () => {
    switch (executionStatus) {
      case 'running':
        return <Loader2 className="size-3 animate-spin text-cyan-400" />;
      case 'success':
        return <CheckCircle2 className="size-3 text-green-400" />;
      case 'failed':
        return <XCircle className="size-3 text-red-400" />;
      default:
        return <Activity className="size-3 text-slate-500" />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0B0F1A]/95 backdrop-blur-3xl border-l border-white/5 overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] lg:rounded-l-3xl">
      {/* Premium Header */}
      <div className="flex items-center justify-between px-8 py-6 bg-gradient-to-b from-white/[0.05] to-transparent border-b border-white/[0.05]">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative size-12 rounded-full bg-[#161B22] flex items-center justify-center border border-white/10 overflow-hidden">
               {chatUI?.platformLogoUrl ? (
                 <img src={chatUI.platformLogoUrl} alt="Bot" className="size-full object-cover" />
               ) : (
                 <BotIcon className="text-cyan-400 size-6" />
               )}
            </div>
            <div className="absolute bottom-0 right-0 size-3.5 bg-green-500 rounded-full border-2 border-[#0B0F1A] shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">{chatUI?.props.botName || 'NeoTrix Assistant'}</h3>
              <Sparkles className="size-3 text-cyan-400 animate-pulse" />
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="size-1.5 bg-green-500 rounded-full animate-pulse" />
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.15em]">System Active</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Debug Mode Toggle */}
          <button 
            onClick={() => setDebugMode(!debugMode)}
            className={cn(
              "p-2.5 border rounded-xl transition-all group flex items-center gap-2",
              debugMode 
                ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400" 
                : "bg-white/[0.03] hover:bg-white/[0.08] border-white/[0.05] text-slate-400 hover:text-cyan-300"
            )}
            title="Toggle Debug Mode"
          >
            <Terminal className="size-4" />
            {debugMode && <span className="text-[10px] font-bold uppercase tracking-wider">Debug</span>}
          </button>
          
           <button 
            onClick={() => {
              onSetSessionId?.(nanoid());
              setExecutionLogs([]);
              setExecutionStatus('idle');
              setLatency(null);
            }}
            className="p-2.5 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.05] rounded-xl transition-all group"
            title="Reset Session"
          >
            <RotateCcw className="size-4 text-slate-400 group-hover:text-cyan-300 group-hover:rotate-180 transition-all duration-700" />
          </button>
        </div>
      </div>

      {/* Main Content Area with Debug Panel */}
      <div className="flex-1 flex overflow-hidden">
        {/* Message Area */}
        <div className={cn(
          "flex-1 overflow-y-auto px-8 py-6 space-y-8 scrollbar-none transition-all",
          debugMode ? "w-1/2" : "w-full"
        )}>
          <AnimatePresence initial={false}>
            {messages.length === 0 && (
               <motion.div 
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 className="h-full flex flex-col items-center justify-center pt-10 pb-20 px-4"
               >
                 <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-white/70 tracking-tight mb-8">
                   How can I help?
                 </h2>
                 
                 <div className="w-full max-w-xl relative group mt-2 mb-10">
                    <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 rounded-3xl blur-xl opacity-0 transition duration-700"></div>
                    <div className="relative flex items-center gap-3 bg-white/[0.04] border border-white/10 rounded-2xl p-2 pl-6 shadow-2xl transition-all duration-300">
                      <span className="text-slate-500 font-medium text-sm">Build an agent or perform a task...</span>
                      <div className="flex-1" />
                      <button className="p-2 text-slate-500 hover:text-white transition-colors">
                         <Paperclip className="size-4" />
                      </button>
                      <button className="p-2 text-slate-500 hover:text-white transition-colors">
                         <Mic className="size-4" />
                      </button>
                      <button className="size-10 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl flex items-center justify-center transition-all shadow-[0_0_15px_rgba(6,182,212,0.4)]">
                         <Send className="size-4" />
                      </button>
                    </div>
                 </div>

                 <div className="flex flex-wrap justify-center gap-3 max-w-2xl">
                   {[
                     { label: 'Personal website', icon: <Globe className="size-3.5" /> },
                     { label: 'Customer support email', icon: <Mail className="size-3.5" /> },
                     { label: 'Outbound sales calls', icon: <PhoneCall className="size-3.5" /> },
                     { label: 'Lead gen', icon: <Target className="size-3.5" /> },
                     { label: 'Meeting recorder', icon: <MonitorPlay className="size-3.5" /> },
                     { label: 'LinkedIn outreach', icon: <Briefcase className="size-3.5" /> },
                     { label: 'Support chatbot', icon: <BotIcon className="size-3.5" /> }
                   ].map((chip) => (
                     <button
                       key={chip.label}
                       onClick={() => {
                         sendMessage(chip.label);
                         setInput('');
                       }}
                       disabled={isSending}
                       className={cn(
                         "px-4 py-2.5 rounded-full bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-white/10 text-slate-300 text-xs font-medium transition-all flex items-center gap-2 hover:scale-105 active:scale-95 shadow-sm",
                         isSending && "opacity-50 cursor-not-allowed hover:scale-100"
                       )}
                     >
                       <span className="opacity-70">{chip.icon}</span>
                       {chip.label}
                     </button>
                   ))}
                 </div>
               </motion.div>
            )}
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20, y: 10 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 120 }}
                className={cn(
                  "flex w-full group/msg",
                  msg.role === 'user' ? "justify-end" : "justify-start"
                )}
              >
                <div className={cn(
                  "max-w-[85%] flex gap-4",
                  msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                )}>
                  <div className={cn(
                    "size-8 rounded-xl flex items-center justify-center shrink-0 border transition-transform duration-300 group-hover/msg:scale-110",
                    msg.role === 'user' 
                      ? "bg-blue-600/10 border-blue-500/20" 
                      : "bg-cyan-600/10 border-cyan-500/20"
                  )}>
                    {msg.role === 'user' ? <User className="size-4 text-blue-400" /> : <BotIcon className="size-4 text-cyan-400" />}
                  </div>
                  
                  <div className={cn(
                    "p-5 rounded-2xl text-[13px] font-medium leading-[1.6] shadow-2xl relative",
                    msg.role === 'user'
                      ? "bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-tr-none border border-white/10"
                      : "bg-white/[0.03] backdrop-blur-3xl text-slate-100 rounded-tl-none border border-white/5 transition-colors"
                  )}>
                    {msg.role === 'user' ? (
                      <p className="whitespace-pre-wrap">{msg.textContent}</p>
                    ) : (
                      <div className="prose prose-sm prose-invert max-w-none break-words prose-p:leading-relaxed prose-pre:my-0 prose-pre:bg-transparent">
                        <ReactMarkdown
                          components={{
                            p: ({ children }) => <span className="block mb-3 last:mb-0">{children}</span>,
                            a: ({ children, href }) => <a href={href} target="_blank" rel="noreferrer" className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2">{children}</a>,
                            code: ({ node, className, children, ...props }) => {
                              const isInline = !className?.includes('language-');
                              return isInline ? (
                                <code className="bg-black/30 rounded px-1.5 py-0.5 font-mono text-[11.5px] text-cyan-300" {...props}>
                                  {children}
                                </code>
                              ) : (
                                <code className={cn("text-[11.5px] font-mono grid", className)} {...props}>
                                  {children}
                                </code>
                              );
                            },
                            pre: ({ children }) => {
                              const extractText = (node: any): string => {
                                if (typeof node === 'string') return node;
                                if (Array.isArray(node)) return node.map(extractText).join('');
                                if (node?.props?.children) return extractText(node.props.children);
                                return '';
                              };
                              const codeText = extractText(children);
                              
                              return (
                                <div className="relative group/code my-4">
                                  <pre className="bg-[#0B0F1A]/80 rounded-xl p-4 overflow-x-auto border border-white/10 shadow-inner">
                                    {children}
                                  </pre>
                                  <button 
                                    onClick={() => navigator.clipboard.writeText(codeText)}
                                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/5 opacity-0 group-hover/code:opacity-100 hover:bg-white/10 transition-all text-slate-400 hover:text-white"
                                    title="Copy code"
                                  >
                                    <Copy className="size-3.5" />
                                  </button>
                                </div>
                              );
                            },
                          }}
                        >
                          {msg.textContent}
                        </ReactMarkdown>
                      </div>
                    )}
                    
                    {msg.role === 'bot' && (
                      <div className="absolute -bottom-3 right-4 opacity-0 group-hover/msg:opacity-100 transition-opacity z-10">
                        <button 
                          onClick={() => navigator.clipboard.writeText(String(msg.textContent || ''))}
                          className="px-2 py-1 rounded-md bg-[#161B22] hover:bg-[#1E2530] border border-white/10 flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-slate-400 hover:text-white transition-colors shadow-lg"
                        >
                          <Copy className="size-3" /> Copy Output
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
            
            {/* Streaming Content Message */}
            {localStreamingContent && (
               <motion.div
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 className="flex w-full justify-start mb-4"
               >
                 <div className="max-w-[85%] flex gap-4">
                   <div className="size-8 rounded-xl bg-cyan-600/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                     <BotIcon className="size-4 text-cyan-400 animate-pulse" />
                   </div>
                   <div className="p-5 rounded-2xl text-[13px] font-medium leading-[1.6] shadow-2xl relative bg-white/[0.03] backdrop-blur-3xl text-slate-100 rounded-tl-none border border-white/5">
                      <div className="prose prose-sm prose-invert max-w-none break-words">
                        <ReactMarkdown>
                           {localStreamingContent.replace(/<<<(.*?)>>>/g, '').trim()}
                        </ReactMarkdown>
                      </div>
                   </div>
                 </div>
               </motion.div>
            )}

            {isSending && !localStreamingContent && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="flex justify-start gap-4 mb-4"
              >
                <div className="size-8 rounded-xl bg-cyan-600/10 border border-cyan-500/20 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(6,182,212,0.15)] relative">
                  <div className="absolute inset-0 bg-cyan-500/20 rounded-xl animate-pulse" />
                  <BotIcon className="size-4 text-cyan-400 relative z-10" />
                </div>
                <div className="bg-white/[0.03] backdrop-blur-3xl px-5 py-4 rounded-2xl rounded-tl-none border border-white/5 flex flex-col gap-2 min-w-[200px] shadow-lg">
                  <div className="flex items-center gap-3">
                    <Loader2 className="size-3.5 text-cyan-400 animate-spin" />
                    <motion.span 
                      animate={{ opacity: [1, 0.5, 1] }} 
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="text-[13px] font-medium bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent"
                    >
                      Thinking...
                    </motion.span>
                  </div>
                  <div className="flex gap-1 mt-1">
                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ x: '-100%' }}
                        animate={{ x: '100%' }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                        className="h-full w-1/3 bg-gradient-to-r from-transparent via-cyan-500 to-transparent"
                      />
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500 font-medium">Analyzing workflow topology</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Debug Panel */}
        <AnimatePresence>
          {debugMode && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: '50%', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="border-l border-white/5 bg-black/30 overflow-hidden"
            >
              <div className="h-full flex flex-col">
                <div className="p-4 border-b border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Terminal className="size-4 text-cyan-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Execution Log</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusIcon />
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-wider",
                      executionStatus === 'running' && "text-cyan-400",
                      executionStatus === 'success' && "text-green-400",
                      executionStatus === 'failed' && "text-red-400",
                      executionStatus === 'idle' && "text-slate-500",
                    )}>
                      {executionStatus}
                    </span>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-[11px]">
                  {executionLogs.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-slate-600">
                      <p>No execution logs yet</p>
                    </div>
                  ) : (
                    executionLogs.map((log) => (
                      <motion.div
                        key={log.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={cn(
                          "p-2 rounded-lg border",
                          log.type === 'request' && "bg-blue-500/5 border-blue-500/20 text-blue-300",
                          log.type === 'response' && "bg-green-500/5 border-green-500/20 text-green-300",
                          log.type === 'tool_call' && "bg-purple-500/5 border-purple-500/20 text-purple-300",
                          log.type === 'error' && "bg-red-500/5 border-red-500/20 text-red-300",
                        )}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[9px] uppercase font-bold opacity-60">{log.type}</span>
                          <span className="text-[9px] opacity-40">
                            {log.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="leading-relaxed">{log.message}</p>
                      </motion.div>
                    ))
                  )}
                  <div ref={logsEndRef} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input Area (only show if messages exist, otherwise the hero input handles it) */}
      <AnimatePresence>
        {messages.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="p-8 pt-4 shrink-0"
          >
            <div className="relative group/input">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 rounded-3xl blur-xl opacity-0 group-focus-within/input:opacity-100 transition duration-700"></div>
              <div className="relative flex items-end gap-3 bg-white/[0.03] hover:bg-white/[0.05] focus-within:bg-white/[0.06] border border-white/10 rounded-2xl p-3 pr-4 pl-6 shadow-2xl focus-within:border-cyan-500/50 transition-all duration-300">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      if (input.trim()) {
                        sendMessage(input);
                        setInput('');
                      }
                    }
                  }}
                  placeholder="Send a message to trigger your workflow..."
                  className="flex-1 bg-transparent border-0 focus:ring-0 text-white placeholder:text-slate-600 text-[13px] font-medium py-3.5 resize-none max-h-40 scrollbar-none leading-relaxed"
                  rows={1}
                />
                <div className="flex items-center gap-2 pb-2">
                  <button className="p-2 text-slate-600 hover:text-cyan-400 transition-all active:scale-90">
                    <Paperclip className="size-5" />
                  </button>
                  <button 
                    onClick={() => {
                      if (input.trim()) {
                        sendMessage(input);
                        setInput('');
                      }
                    }}
                    disabled={!input.trim() || isSending}
                    className="size-11 bg-gradient-to-br from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-600 text-white rounded-xl flex items-center justify-center transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] active:scale-95 group/btn"
                  >
                    <Send className="size-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                  </button>
                </div>
              </div>
            </div>
            <div className="flex justify-between items-center mt-6">
               <div className="flex items-center gap-4">
                 <div className="flex items-center gap-2">
                   <div className={cn(
                     "size-1.5 rounded-full animate-pulse",
                     executionStatus === 'running' && "bg-cyan-500",
                     executionStatus === 'success' && "bg-green-500",
                     executionStatus === 'failed' && "bg-red-500",
                     executionStatus === 'idle' && "bg-blue-500",
                   )} />
                   <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                     {latency ? `Latency: ${latency}ms` : 'Ready'}
                   </p>
                 </div>
                 {mode === ChatDrawerSource.TEST_FLOW && (
                   <span className="text-[9px] text-cyan-500/60 uppercase tracking-wider font-bold px-2 py-1 bg-cyan-500/10 rounded-full border border-cyan-500/20">
                     Testing Mode
                   </span>
                 )}
               </div>
               <p className="text-[10px] text-slate-600 uppercase tracking-[0.2em] font-medium leading-none">Powered by NeoTrix Core</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

