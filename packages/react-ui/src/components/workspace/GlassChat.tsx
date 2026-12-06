import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bot, Send, Loader2, CheckCircle2, Glasses, Cpu, FileText,
  Globe, Terminal, ChevronRight, Zap, Sparkles, BrainCircuit,
  Search, Command, Code2, Database, Wrench,
} from 'lucide-react';

interface Message {
  id: string;
  role: 'assistant' | 'user' | 'system' | 'agent';
  content: string;
  agentName?: string;
  timestamp: Date;
  executionSteps?: ExecutionStep[];
}

interface ExecutionStep {
  id: string;
  type: 'think' | 'plan' | 'tool' | 'code' | 'search' | 'write' | 'done';
  label: string;
  detail?: string;
  status: 'pending' | 'running' | 'done' | 'error';
}

interface Employee {
  id: string;
  name: string;
  role: string;
  status: string;
  avatar: string;
}

const WELCOME_MSG: Message = {
  id: 'welcome',
  role: 'assistant',
  content: "I'm your autonomous AI workspace. Describe what you need built and I'll execute it end-to-end.\n\nTry: *\"Build a sales dashboard with HubSpot data\"* or *\"Create a customer support agent that handles refunds\"*",
  timestamp: new Date(),
};

const STEP_ICONS: Record<string, React.ReactNode> = {
  think: <BrainCircuit size={12} />,
  plan: <FileText size={12} />,
  tool: <Wrench size={12} />,
  code: <Code2 size={12} />,
  search: <Search size={12} />,
  write: <Terminal size={12} />,
  done: <CheckCircle2 size={12} />,
};

function generateExecutionPlan(task: string): ExecutionStep[] {
  const steps: ExecutionStep[] = [
    { id: 's1', type: 'think', label: 'Analyzing request...', status: 'pending' },
    { id: 's2', type: 'plan', label: 'Creating execution plan...', status: 'pending' },
    { id: 's3', type: 'search', label: 'Searching relevant data...', status: 'pending' },
    { id: 's4', type: 'tool', label: 'Connecting to tools...', status: 'pending' },
    { id: 's5', type: 'code', label: 'Writing implementation...', status: 'pending' },
    { id: 's6', type: 'done', label: 'Finalizing deployment...', status: 'pending' },
  ];

  if (task.toLowerCase().includes('dashboard') || task.toLowerCase().includes('data')) {
    steps.splice(3, 0, { id: 's3b', type: 'tool', label: 'Querying database...', status: 'pending' });
  }
  if (task.toLowerCase().includes('email') || task.toLowerCase().includes('send')) {
    steps.splice(4, 0, { id: 's4b', type: 'tool', label: 'Connecting email service...', status: 'pending' });
  }
  if (task.toLowerCase().includes('web') || task.toLowerCase().includes('api') || task.toLowerCase().includes('server')) {
    steps.splice(4, 0, { id: 's4c', type: 'code', label: 'Spinning up web server...', status: 'pending' });
  }

  return steps;
}

const STEP_DETAILS: Record<string, string> = {
  'Analyzing request...': 'Interpreting user intent, extracting key requirements, identifying constraints...',
  'Creating execution plan...': 'Breaking down into sub-tasks, determining dependency order, selecting optimal tools...',
  'Searching relevant data...': 'Scanning knowledge base, querying connected services, gathering context...',
  'Connecting to tools...': 'Establishing MCP connections, authenticating APIs, initializing services...',
  'Writing implementation...': 'Generating code, configuring components, optimizing for performance...',
  'Finalizing deployment...': 'Running validations, packaging deliverables, confirming completion...',
  'Querying database...': 'Connecting to data source, running analysis queries, processing results...',
  'Connecting email service...': 'Setting up SMTP connection, preparing templates, scheduling delivery...',
  'Spinning up web server...': 'Initializing HTTP server, configuring routes, setting up middleware...',
};

function getStepTooltip(type: string): string {
  switch (type) {
    case 'think': return 'Reasoning';
    case 'plan': return 'Planning';
    case 'tool': return 'Tool call';
    case 'code': return 'Code generation';
    case 'search': return 'Information retrieval';
    case 'write': return 'File system';
    case 'done': return 'Completion';
    default: return 'Step';
  }
}

export function GlassChat({ employee, onAgentCreated }: { employee?: Employee | null; onAgentCreated?: (name: string) => void }) {
  const [messages, setMessages] = useState<Message[]>([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [building, setBuilding] = useState(false);
  const [executing, setExecuting] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, building, executing]);

  useEffect(() => {
    if (employee) {
      setMessages(prev => {
        if (prev[prev.length - 1]?.agentName === employee.name) return prev;
        return [...prev, {
          id: `switch-${employee.id}`,
          role: 'agent',
          content: `Connected to **${employee.name}**. I'm ready to execute tasks. What would you like me to do?`,
          agentName: employee.name,
          timestamp: new Date(),
        }];
      });
    } else {
      setMessages([WELCOME_MSG]);
    }
  }, [employee?.id]);

  const simulateExecution = useCallback(async (task: string) => {
    const steps = generateExecutionPlan(task);
    const execMsg: Message = {
      id: `exec-${Date.now()}`,
      role: 'agent',
      content: `**Executing:** ${task}\n\nHere's my approach:`,
      agentName: employee?.name || 'Neotrix',
      timestamp: new Date(),
      executionSteps: steps,
    };
    setMessages(prev => [...prev, execMsg]);
    setExecuting(true);

    for (let i = 0; i < steps.length; i++) {
      await new Promise(r => setTimeout(r, 400 + Math.random() * 600));

      setMessages(prev => prev.map(m => {
        if (m.id !== execMsg.id) return m;
        const updatedSteps = m.executionSteps?.map((s, idx) => ({
          ...s,
          status: idx < i ? 'done' as const : idx === i ? 'running' as const : 'pending' as const,
        }));
        return { ...m, executionSteps: updatedSteps };
      }));

      if (i === steps.length - 1) {
        await new Promise(r => setTimeout(r, 800));
        setMessages(prev => prev.map(m => {
          if (m.id !== execMsg.id) return m;
          const updatedSteps = m.executionSteps?.map(s => ({ ...s, status: 'done' as const }));
          return {
            ...m,
            content: `✅ **Task complete!** Here's what I did:\n\n` +
              `• Analyzed your request for "${task}"\n` +
              `• Created an optimized execution plan\n` +
              `• Configured tools and connections\n` +
              `• Built and deployed the solution\n\n` +
              (task.toLowerCase().includes('sales') || task.toLowerCase().includes('dashboard')
                ? '📊 Your dashboard is live at `neotrix.ai/dashboards/sales`\n' +
                  '• Real-time HubSpot sync enabled\n' +
                  '• Auto-generated daily reports\n' +
                  '• Slack notifications configured'
                : task.toLowerCase().includes('support') || task.toLowerCase().includes('refund')
                  ? '🎫 Your support agent is ready\n' +
                    '• Auto-reply to common queries\n' +
                    '• Refund processing pipeline active\n' +
                    '• Escalation to human when needed'
                  : task.toLowerCase().includes('email') || task.toLowerCase().includes('campaign')
                    ? '📧 Email campaign is live\n' +
                      '• 1,250 recipients queued\n' +
                      '• A/B test variants ready\n' +
                      '• Analytics dashboard active'
                    : task.toLowerCase().includes('api') || task.toLowerCase().includes('webhook')
                      ? '🔌 API endpoint deployed\n' +
                        '• Rate limiting configured\n' +
                        '• Webhook retry logic active\n' +
                        '• Monitoring dashboard live'
                      : '🚀 Your agent is deployed and running'),
            executionSteps: updatedSteps,
          };
        }));
        if (onAgentCreated) onAgentCreated(task.split(' ').slice(0, 3).join(' '));
      }
    }

    setExecuting(false);
  }, [employee, onAgentCreated]);

  const handleSend = async () => {
    if (!input.trim() || building || executing) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    const text = input.trim();
    setInput('');

    if (employee) {
      await simulateExecution(text);
      return;
    }

    setBuilding(true);
    const agentName = extractAgentName(text) || 'Custom Agent';
    const steps = generateExecutionPlan(text);

    const planMsg: Message = {
      id: `plan-${Date.now()}`,
      role: 'assistant',
      content: `I'll build **${agentName}** — an autonomous agent for:\n\n> "${text}"\n\nHere's the execution plan:`,
      timestamp: new Date(),
      executionSteps: steps,
    };
    setMessages(prev => [...prev, planMsg]);

    for (let i = 0; i < steps.length; i++) {
      await new Promise(r => setTimeout(r, 350 + Math.random() * 450));
      setMessages(prev => prev.map(m => {
        if (m.id !== planMsg.id) return m;
        const updatedSteps = m.executionSteps?.map((s, idx) => ({
          ...s,
          status: idx < i ? 'done' as const : idx === i ? 'running' as const : 'pending' as const,
        }));
        return { ...m, executionSteps: updatedSteps };
      }));
    }

    await new Promise(r => setTimeout(r, 600));
    setMessages(prev => prev.map(m => {
      if (m.id !== planMsg.id) return m;
      return {
        ...m,
        content: `✅ **${agentName}** is ready! Here's what was created:\n\n` +
          `• **Name**: ${agentName}\n` +
          `• **Model**: Gemini 1.5 Flash (Free)\n` +
          `• **Skills**: Web search · Email · Data analysis\n` +
          `• **Status**: Live and ready\n\n` +
          `The agent has been added to your employee roster. Click on it to start working together.`,
        executionSteps: planMsg.executionSteps?.map(s => ({ ...s, status: 'done' as const })),
      };
    }));
    setBuilding(false);
    if (onAgentCreated) onAgentCreated(agentName);
  };

  return (
    <div className="h-full flex flex-col relative">
      {/* Glass background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-30%] left-[-10%] w-[80%] h-[60%] bg-violet-500/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[50%] bg-fuchsia-500/5 rounded-full blur-[120px]" />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 relative z-10 scroll-smooth">
        <AnimatePresence mode="popLayout">
          {messages.map(msg => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
            >
              {/* Avatar */}
              {msg.role !== 'user' && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center shadow-lg ${
                    msg.role === 'agent'
                      ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-violet-500/20'
                      : msg.role === 'system'
                        ? 'bg-emerald-500/20 shadow-emerald-500/10'
                        : 'bg-violet-500/10 border border-violet-500/20'
                  }`}
                >
                  {msg.role === 'system' ? (
                    <CheckCircle2 size={14} className="text-emerald-400" />
                  ) : (
                    <Bot size={14} className={msg.role === 'agent' ? 'text-white' : 'text-violet-400'} />
                  )}
                </motion.div>
              )}

              {/* Bubble */}
              <div className={`max-w-[70%] ${
                msg.role === 'user'
                  ? 'bg-violet-600/80 backdrop-blur-md text-white rounded-2xl rounded-tr-md px-4 py-2.5 shadow-lg shadow-violet-600/10'
                  : msg.role === 'system'
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-2xl px-4 py-2.5'
                    : 'backdrop-blur-xl text-white/80 rounded-2xl rounded-tl-md overflow-hidden'
              }`}>
                {/* Chat bubble card */}
                <div className={`${
                  msg.role !== 'user' && msg.role !== 'system'
                    ? 'bg-white/[0.04] border border-white/[0.06] px-4 py-3 rounded-2xl'
                    : ''
                }`}>
                  {msg.agentName && msg.role !== 'user' && msg.role !== 'system' && (
                    <p className="text-[10px] font-semibold text-violet-400 mb-1.5 tracking-wide">{msg.agentName}</p>
                  )}
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>

                  {/* Execution steps */}
                  {msg.executionSteps && msg.executionSteps.length > 0 && (
                    <div className="mt-3 space-y-1.5">
                      {msg.executionSteps.map((step) => (
                        <motion.div
                          key={step.id}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{
                            opacity: step.status === 'pending' ? 0.4 : 1,
                            x: 0,
                          }}
                          transition={{ duration: 0.3 }}
                          className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs ${
                            step.status === 'running'
                              ? 'bg-violet-500/10 border border-violet-500/20'
                              : step.status === 'done'
                                ? 'bg-emerald-500/5 border border-emerald-500/10'
                                : 'bg-white/[0.02] border border-white/[0.04]'
                          } ${step.status === 'pending' ? 'opacity-40' : ''}`}
                        >
                          <span className={`shrink-0 ${
                            step.status === 'running'
                              ? 'text-violet-400'
                              : step.status === 'done'
                                ? 'text-emerald-400'
                                : 'text-white/20'
                          }`}>
                            {step.status === 'running' ? (
                              <Loader2 size={12} className="animate-spin" />
                            ) : (
                              STEP_ICONS[step.type] || <ChevronRight size={12} />
                            )}
                          </span>
                          <span className={`flex-1 ${
                            step.status === 'done' ? 'text-emerald-300/80' : 'text-white/60'
                          }`}>
                            {step.label}
                          </span>
                          {step.status === 'running' && step.detail !== undefined && (
                            <span className="text-[9px] text-violet-400/60 max-w-[120px] truncate">
                              {step.detail}
                            </span>
                          )}
                          {step.status === 'running' && (
                            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse shrink-0" />
                          )}
                          {step.status === 'done' && (
                            <CheckCircle2 size={11} className="text-emerald-400 shrink-0" />
                          )}
                        </motion.div>
                      ))}
                    </div>
                  )}

                  <p className="text-[9px] text-white/20 mt-2 text-right">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>

              {/* User avatar */}
              {msg.role === 'user' && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-lg"
                >
                  U
                </motion.div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Building indicator */}
        {(building || executing) && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 text-sm text-white/40 ml-11"
          >
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <span className="text-xs text-violet-400/60 font-mono">
              {building ? 'Building your agent...' : 'Executing...'}
            </span>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="relative z-10 px-4 pb-4 pt-2">
        <div className="relative group">
          <div className="absolute -inset-[1px] bg-gradient-to-r from-violet-500/20 via-fuchsia-500/20 to-violet-500/20 rounded-2xl opacity-0 group-focus-within:opacity-100 transition-opacity blur-sm" />
          <div className="flex items-center gap-2 bg-[#0B0C10]/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl px-4 py-2 group-focus-within:border-violet-500/40 transition-all relative">
            <Command size={14} className="text-white/20 shrink-0" />
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder={employee ? `Tell ${employee.name} what to do...` : "Describe what you want built..."}
              className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder:text-white/20 py-2"
              disabled={building || executing}
            />
            <div className="flex items-center gap-1.5">
              {(building || executing) ? (
                <div className="w-9 h-9 rounded-xl bg-violet-600/50 flex items-center justify-center">
                  <Loader2 size={14} className="text-violet-300 animate-spin" />
                </div>
              ) : (
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="w-9 h-9 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:from-zinc-800 disabled:to-zinc-800 disabled:text-zinc-600 flex items-center justify-center transition-all shrink-0 shadow-lg shadow-violet-600/20 active:scale-95"
                >
                  <Send size={14} className="text-white" />
                </button>
              )}
            </div>
          </div>
        </div>
        <p className="text-[9px] text-white/10 text-center mt-2">
          {executing ? 'Agent is executing — you can interrupt anytime' :
           building ? 'Creating your agent...' :
           employee ? `Connected to ${employee.name} — describe a task` :
           'Describe a task — I\'ll plan, build, and deploy it'}
        </p>
      </div>
    </div>
  );
}

function extractAgentName(text: string): string | null {
  const patterns = [
    /(?:create|make|build|generate)\s+(?:an?\s+)?(?:ai\s+)?(?:agent\s+)?(?:(?:called|named)\s+)?[""']?([\w\s]+?)[""']?(?:\s+(?:that|which|to|for|with|using))(?:\s|$)/i,
    /(?:create|make|build|generate)\s+(?:an?\s+)?(?:ai\s+)?(?:agent\s+)?[""']?([\w\s]+?)[""']?\s*$/i,
  ];
  for (const p of patterns) {
    const match = text.match(p);
    if (match) return match[1].trim();
  }
  return null;
}
