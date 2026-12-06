import React, { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bot, Sparkles, Cpu, Key, CheckCircle2,
  Zap, Globe, Star, ChevronRight,
  MessageSquare, Wrench, Shield,
} from 'lucide-react';
import { McpConnectButton } from '@/components/workspace/McpConnectButton';
import { getMcpTools, detectMcpTools, createMcpTool } from '@/types/neotrix';
import type { McpTool, Agent } from '@/types/neotrix';
import { McpToolIcon } from '@/components/mcp-center/McpToolIcon';
import { useAgentStore } from '@/stores/agent-store';

interface ModelOption {
  id: string;
  name: string;
  provider: string;
  category: 'free' | 'premium';
  costPer1k: number;
  context: string;
  speed: string;
  bestFor: string;
  badge: string;
}

const FREE_MODELS: ModelOption[] = [
  { id: 'claude-sonnet-lite', name: 'Claude 3.5 Sonnet (Lite)', provider: 'Anthropic', category: 'free', costPer1k: 0, context: '100K tokens', speed: 'Fast', bestFor: 'Same brain as Claude — reasoning, code, analysis', badge: '⭐ SAME BRAIN' },
  { id: 'gemini-flash', name: 'Gemini 1.5 Flash', provider: 'Google', category: 'free', costPer1k: 0, context: '1M tokens', speed: 'Fast', bestFor: 'Chat, summarization, general tasks', badge: 'FREE' },
  { id: 'llama-3', name: 'LLaMA 3 (8B)', provider: 'Meta', category: 'free', costPer1k: 0, context: '8K tokens', speed: 'Fast', bestFor: 'Simple tasks, classification, extraction', badge: 'FREE' },
  { id: 'mistral-7b', name: 'Mistral 7B', provider: 'Mistral', category: 'free', costPer1k: 0, context: '32K tokens', speed: 'Fast', bestFor: 'Code, multilingual, efficient', badge: 'FREE' },
  { id: 'deepseek-coder', name: 'DeepSeek Coder V2', provider: 'DeepSeek', category: 'free', costPer1k: 0, context: '128K tokens', speed: 'Fast', bestFor: 'Code generation, debugging', badge: 'FREE' },
];

const PREMIUM_MODELS: ModelOption[] = [
  { id: 'claude-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic', category: 'premium', costPer1k: 3.00, context: '200K tokens', speed: 'Fast', bestFor: 'Complex reasoning, code, analysis', badge: 'POPULAR' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', category: 'premium', costPer1k: 5.00, context: '128K tokens', speed: 'Fast', bestFor: 'Vision, multi-modal, general intelligence', badge: 'TOP' },
  { id: 'claude-opus', name: 'Claude 3 Opus', provider: 'Anthropic', category: 'premium', costPer1k: 15.00, context: '200K tokens', speed: 'Moderate', bestFor: 'Maximum intelligence, research, complex analysis', badge: '🚀 BEST' },
  { id: 'gemini-pro', name: 'Gemini 1.5 Pro', provider: 'Google', category: 'premium', costPer1k: 3.50, context: '2M tokens', speed: 'Moderate', bestFor: 'Long context, research, document analysis', badge: 'PRO' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI', category: 'premium', costPer1k: 0.15, context: '128K tokens', speed: 'Fast', bestFor: 'Budget-friendly, general tasks', badge: 'BUDGET' },
];

type Question = {
  id: string;
  question: string;
  options: string[];
  answer: string;
};

type ThinkingPhase = null |
  'analyzing' | 'understanding' | 'generating' |
  'processing' | 'thinking' | 'recommending' | 'deploy-step';

const THINKING_LABELS: Record<string, string> = {
  analyzing: 'Analyzing your request...',
  understanding: 'Understanding requirements...',
  generating: 'Generating follow-up questions...',
  processing: 'Processing your answer...',
  thinking: 'Thinking...',
  recommending: 'Finding the best model...',
  'deploy-step': 'Deploying your AI employee...',
};

const THINKING_DETAILS: Record<string, string> = {
  analyzing: 'Extracting key requirements, detecting MCP tools, identifying constraints...',
  understanding: 'Parsing intent, mapping to capabilities, optimizing configuration...',
  generating: 'Crafting contextual questions based on your specific needs...',
  processing: 'Recording preferences, updating agent profile, refining suggestions...',
  thinking: 'Evaluating options, cross-referencing capabilities, preparing recommendations...',
  recommending: 'Analyzing task requirements, comparing model capabilities, selecting optimal configuration...',
  'deploy-step': 'Configuring model, connecting MCP tools, setting up workspace...',
};

export function AgentBuilder() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'describe' | 'followup' | 'configure' | 'deploying' | 'done'>('describe');
  const [prompt, setPrompt] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [selectedModel, setSelectedModel] = useState('claude-sonnet-lite');
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({});
  const [detectedMcps, setDetectedMcps] = useState<McpTool[]>([]);
  const [selectedMcpIds, setSelectedMcpIds] = useState<string[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [thinkingPhase, setThinkingPhase] = useState<ThinkingPhase>(null);

  const { addAgent } = useAgentStore();

  const selectedModelData = [...FREE_MODELS, ...PREMIUM_MODELS].find(m => m.id === selectedModel);
  const isPaidSelected = selectedModelData?.category === 'premium';

  const detectedFromPrompt = useMemo(() => detectMcpTools(prompt), [prompt]);

  const generateFollowUpQuestions = useCallback((text: string) => {
    const lower = text.toLowerCase();
    const qs: Question[] = [
      { id: 'platforms', question: 'Which platforms will this agent work with?', options: [], answer: '' },
      { id: 'tools', question: 'Which tools does it need access to?', options: [], answer: '' },
      { id: 'tone', question: 'What tone or style should it use?', options: ['Professional', 'Casual', 'Friendly', 'Technical', 'Custom'], answer: '' },
      { id: 'goals', question: 'What are the main goals for this agent?', options: [], answer: '' },
    ];
    if (lower.includes('facebook') || lower.includes('ads') || lower.includes('social')) {
      qs[0].options = ['Facebook', 'Instagram', 'Twitter', 'LinkedIn', 'TikTok'];
    } else if (lower.includes('email') || lower.includes('campaign')) {
      qs[0].options = ['Gmail', 'Outlook', 'HubSpot', 'Mailchimp', 'SendGrid'];
    } else if (lower.includes('support') || lower.includes('customer')) {
      qs[0].options = ['Slack', 'Zendesk', 'Intercom', 'Freshdesk', 'Email'];
    } else if (lower.includes('sales') || lower.includes('lead')) {
      qs[0].options = ['HubSpot', 'Salesforce', 'LinkedIn', 'Gmail', 'Slack'];
    } else {
      qs[0].options = ['Web', 'API', 'Database', 'Slack', 'Email'];
    }
    qs[1].options = getMcpTools().slice(0, 8).map(t => t.name);
    const detected = detectMcpTools(text);
    setDetectedMcps(detected);
    setSelectedMcpIds(detected.map(t => t.id));
    return qs;
  }, []);

  const handleDescribeContinue = () => {
    if (!prompt.trim()) return;
    setThinkingPhase('analyzing');
    const lower = prompt.toLowerCase();

    setTimeout(() => {
      setThinkingPhase('understanding');
      // Auto-name
      if (!name) {
        const words = lower.replace(/[\.\,\!]/g, '').split(' ');
        for (const w of words) {
          if (['sales', 'support', 'data', 'email', 'code', 'marketing', 'hr', 'finance', 'social', 'content'].includes(w)) {
            setName(w.charAt(0).toUpperCase() + w.slice(1) + ' Pro');
            break;
          }
        }
      }
      if (!role) {
        if (lower.includes('facebook') || lower.includes('social') || lower.includes('ads')) setRole('Social Media Manager');
        else if (lower.includes('email') || lower.includes('campaign')) setRole('Email Marketing Specialist');
        else if (lower.includes('support') || lower.includes('help')) setRole('Customer Support');
        else if (lower.includes('sales') || lower.includes('lead')) setRole('Lead Generation');
        else if (lower.includes('data') || lower.includes('analytics')) setRole('Data Analyst');
        else if (lower.includes('content') || lower.includes('write')) setRole('Content Creator');
        else setRole('AI Employee');
      }
      setQuestions(generateFollowUpQuestions(prompt));

      setTimeout(() => {
        setThinkingPhase('generating');
        setTimeout(() => {
          setCurrentQ(0);
          setThinkingPhase(null);
          setStep('followup');
        }, 800);
      }, 600);
    }, 1200);
  };

  const handleAnswer = (answer: string) => {
    setQuestions(prev => prev.map((q, i) => i === currentQ ? { ...q, answer } : q));
    setThinkingPhase('processing');
    setTimeout(() => {
      setThinkingPhase('thinking');
      setTimeout(() => {
        if (currentQ < questions.length - 1) {
          setThinkingPhase(null);
          setCurrentQ(prev => prev + 1);
        } else {
          handleRecommend();
          setTimeout(() => {
            setThinkingPhase('recommending');
            setTimeout(() => {
              setThinkingPhase(null);
              setStep('configure');
            }, 800);
          }, 400);
        }
      }, 500);
    }, 500);
  };

  const handleRecommend = () => {
    const lower = prompt.toLowerCase();
    const recs: Record<string, string> = {
      'sales': 'claude-sonnet', 'support': 'claude-sonnet-lite', 'code': 'claude-sonnet',
      'data': 'gemini-pro', 'content': 'gpt-4o', 'social': 'claude-sonnet'
    };
    for (const [key, model] of Object.entries(recs)) {
      if (lower.includes(key)) { setSelectedModel(model); return; }
    }
    setSelectedModel('claude-sonnet-lite');
  };

  const handleDeploy = () => {
    setStep('deploying');
    const newAgent: Agent = {
      id: `emp-${Date.now()}`,
      name: name || 'Custom Agent',
      role: role || 'AI Employee',
      status: 'online',
      model: selectedModelData?.name || 'Claude Sonnet Lite',
      tasksCompleted: 0,
      successRate: 100,
      avatar: (name || 'Custom Agent').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
      mcpTools: detectedMcps.filter(t => selectedMcpIds.includes(t.id)).map(t => ({ ...t, status: 'connected' as const })),
    };
    addAgent(newAgent);
    setTimeout(() => {
      setStep('done');
      setTimeout(() => {
        navigate(`/workspace/${newAgent.id}`);
      }, 2500);
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans antialiased selection:bg-violet-500/30">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_20%,rgba(139,92,246,0.06),transparent)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:48px_48px]" />
      </div>

      {/* ── Header ─────────────────────────────────────── */}
      <header className="relative z-20 flex items-center justify-between px-6 py-4 border-b border-white/5 bg-[#050505]/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-white/30 hover:text-white/60 text-sm">Back</button>
          <span className="text-white/10 mx-1">/</span>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center">
              <Bot size={15} className="text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight">Hire AI Employee</span>
          </div>
        </div>
        <McpConnectButton />
      </header>

      <div className="relative z-10 max-w-3xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {thinkingPhase && (
            <motion.div
              key="thinking"
              initial={{ opacity: 0, y: 10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-lg mx-auto pt-20"
            >
              <div className="bg-[#0B0C10]/60 backdrop-blur-sm border border-violet-500/20 rounded-2xl p-8 text-center">
                <div className="flex justify-center gap-1.5 mb-5">
                  <div className="w-2.5 h-2.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2.5 h-2.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2.5 h-2.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <p className="text-base font-semibold text-violet-300/90">{THINKING_LABELS[thinkingPhase] || 'Thinking...'}</p>
                <p className="text-[11px] text-violet-400/60 mt-2 max-w-xs mx-auto leading-relaxed">{THINKING_DETAILS[thinkingPhase]}</p>
              </div>
            </motion.div>
          )}

          {!thinkingPhase && step === 'describe' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border border-violet-500/20 flex items-center justify-center mx-auto">
                <Sparkles size={28} className="text-violet-400" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight">Describe Your AI Employee</h1>
              <p className="text-sm text-white/40 max-w-lg mx-auto leading-relaxed">
                Tell us what you need in plain English. We'll ask follow-up questions and build the perfect AI employee for you.
              </p>
            </div>

            <div className="bg-[#0B0C10]/60 backdrop-blur-sm border border-white/[0.08] rounded-2xl p-6 space-y-5">
              <textarea
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="I need an AI agent that creates Facebook ads with Higgsfield and publishes them automatically..."
                className="w-full h-32 bg-black/50 border border-white/10 rounded-xl p-4 text-sm text-white placeholder:text-white/12 focus:outline-none focus:border-violet-500/40 resize-none transition-all leading-relaxed"
              />

              <div className="flex items-center gap-2 text-xs text-white/25">
                <Zap size={12} />
                Examples: "AI sales rep that emails leads from HubSpot" · "Social media manager for Facebook & Instagram" · "Customer support agent connected to Slack"
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-medium text-white/40 uppercase tracking-wider">Employee Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Auto-detected from prompt"
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-violet-500/40"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-medium text-white/40 uppercase tracking-wider">Role</label>
                  <input
                    type="text"
                    value={role}
                    onChange={e => setRole(e.target.value)}
                    placeholder="Auto-detected from prompt"
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-violet-500/40"
                  />
                </div>
              </div>
            </div>

            {/* Detected MCPs preview */}
            {detectedFromPrompt.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="px-4 py-3 rounded-xl bg-violet-500/5 border border-violet-500/15"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Wrench size={14} className="text-violet-400 shrink-0" />
                  <p className="text-xs text-violet-300/80">
                    Detected <span className="text-violet-200 font-semibold">{detectedFromPrompt.length}</span> tool{detectedFromPrompt.length > 1 ? 's' : ''}:
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {detectedFromPrompt.map(tool => (
                    <span key={tool.id} className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-violet-500/10 border border-violet-500/20 text-[10px] text-violet-300">
                      <McpToolIcon toolId={tool.id} size={10} />
                      {tool.name}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            <div className="flex gap-3 justify-end">
              <button onClick={() => navigate('/dashboard')} className="px-6 py-3 rounded-xl border border-white/10 text-sm text-white/50 hover:bg-white/5 transition-colors">
                Cancel
              </button>
              <button
                onClick={handleDescribeContinue}
                disabled={!prompt.trim()}
                className="relative group text-sm font-semibold"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-xl blur opacity-60 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-[#050505] text-white px-6 py-3 rounded-[10px] group-hover:bg-black transition-colors flex items-center gap-2">
                  Continue <ChevronRight size={14} />
                </div>
              </button>
            </div>
          </motion.div>
        )}

        {/* ── Step: Follow-up Questions ─────────────────────── */}
        {!thinkingPhase && step === 'followup' && questions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto">
                <MessageSquare size={22} className="text-violet-400" />
              </div>
              <h2 className="text-xl font-bold tracking-tight">Let's refine your employee</h2>
              <p className="text-sm text-white/40">A few quick questions to build the perfect AI employee.</p>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentQ}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="bg-[#0B0C10]/60 backdrop-blur-sm border border-white/[0.08] rounded-2xl p-8"
              >
                <div className="flex items-center gap-2 mb-1">
                  {questions.map((_, i) => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                      i <= currentQ ? 'bg-violet-500/50' : 'bg-white/5'
                    }`} />
                  ))}
                </div>
                <p className="text-[10px] text-white/30 font-mono mb-6">Question {currentQ + 1} of {questions.length}</p>

                <p className="text-lg font-medium text-white/90 mb-6">{questions[currentQ].question}</p>

                <div className="space-y-2">
                  {questions[currentQ].options.map(opt => (
                    <button
                      key={opt}
                      onClick={() => handleAnswer(opt)}
                      className="w-full text-left px-5 py-3.5 rounded-xl border border-white/10 hover:border-violet-500/30 hover:bg-violet-500/5 transition-all text-sm text-white/70 hover:text-white/90"
                    >
                      {opt}
                    </button>
                  ))}
                  <button
                    onClick={() => handleAnswer('Custom')}
                    className="w-full text-left px-5 py-3 rounded-xl border border-dashed border-white/5 hover:border-white/20 text-sm text-white/30 hover:text-white/50 transition-all"
                  >
                    Something else (skip)
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}

        {/* ── Step: Configure ───────────────────────────────── */}
        {!thinkingPhase && step === 'configure' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold tracking-tight">Configure {name || 'Employee'}</h2>
                <p className="text-sm text-white/40 mt-0.5">{role || 'AI Employee'}</p>
              </div>
              <button onClick={() => setStep('followup')} className="text-xs text-white/30 hover:text-white/60">
                Edit
              </button>
            </div>

            {/* Detected MCPs */}
            {detectedMcps.length > 0 && (
              <div className="bg-[#0B0C10]/60 backdrop-blur-sm border border-violet-500/20 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Wrench size={14} className="text-violet-400" />
                  <span className="text-sm font-medium text-white">Detected MCP Tools</span>
                </div>
                <p className="text-xs text-white/40 mb-3">We automatically detected these tools from your request. They'll be connected to your agent.</p>
                <div className="flex flex-wrap gap-2">
                  {detectedMcps.map(tool => {
                    const known = getMcpTools().some(t => t.id === tool.id);
                    return (
                      <span key={tool.id} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs ${
                        known
                          ? 'bg-violet-500/10 border border-violet-500/20 text-violet-300'
                          : 'bg-amber-500/10 border border-amber-500/20 text-amber-300'
                      }`}>
                        <McpToolIcon toolId={tool.id} size={12} />
                        {tool.name}
                        {!known && <span className="text-[8px] text-amber-400/60 ml-0.5">custom</span>}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Model Selection */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Cpu size={14} className="text-violet-400" />
                  Choose Model
                </h3>
                <span className="text-[10px] text-white/30 bg-white/5 px-2 py-0.5 rounded-full">Bring Your Own Model</span>
              </div>
              <p className="text-xs text-white/30">Neotrix doesn't charge for model usage. You provide your own API key for the model you choose. Free models available.</p>

              <div>
                <p className="text-[10px] font-semibold text-emerald-400/60 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Free Models
                </p>
                <div className="space-y-1.5">
                  {FREE_MODELS.map(m => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedModel(m.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${
                        selectedModel === m.id
                          ? 'bg-emerald-500/10 border-emerald-500/30'
                          : 'bg-[#0B0C10]/40 border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${selectedModel === m.id ? 'bg-emerald-500/20' : 'bg-white/5'}`}>
                        <Cpu size={14} className={selectedModel === m.id ? 'text-emerald-400' : 'text-white/30'} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-white/90">{m.name}</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            m.badge.includes('SAME BRAIN') ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
                          }`}>{m.badge}</span>
                        </div>
                        <p className="text-[10px] text-white/40">{m.provider} · {m.context}</p>
                      </div>
                      <p className="text-xs font-bold text-emerald-400">$0</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <p className="text-[10px] font-semibold text-violet-400/60 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400" /> Premium Models — BYOK
                </p>
                <div className="space-y-1.5">
                  {PREMIUM_MODELS.map(m => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedModel(m.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${
                        selectedModel === m.id
                          ? 'bg-violet-500/10 border-violet-500/30'
                          : 'bg-[#0B0C10]/40 border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${selectedModel === m.id ? 'bg-violet-500/20' : 'bg-white/5'}`}>
                        <Star size={14} className={selectedModel === m.id ? 'text-violet-400' : 'text-white/30'} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-white/90">{m.name}</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300">{m.badge}</span>
                        </div>
                        <p className="text-[10px] text-white/40">{m.provider} · {m.context}</p>
                      </div>
                      <p className="text-xs font-bold text-white/60">${m.costPer1k.toFixed(2)}/1K</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* API Key */}
              {isPaidSelected && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-[#0B0C10]/60 border border-violet-500/20 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <Key size={14} className="text-violet-400" />
                    <span className="text-sm font-medium text-white">API Key Required</span>
                    <span className="ml-auto text-[10px] text-white/30 bg-white/5 px-2 py-0.5 rounded-full">Bring Your Own</span>
                  </div>
                  <p className="text-xs text-white/40">This model requires an API key. You provide it — we never charge you for model usage.</p>
                  <div className="space-y-2">
                    {['openai', 'anthropic', 'google'].includes(selectedModelData?.provider?.toLowerCase() || '') && (
                      <ApiKeyInput
                        label={`${selectedModelData?.provider} API Key`}
                        placeholder={selectedModelData?.provider === 'OpenAI' ? 'sk-...' : selectedModelData?.provider === 'Anthropic' ? 'sk-ant-...' : 'AIza...'}
                        value={apiKeys[selectedModelData?.provider?.toLowerCase() || ''] || ''}
                        onChange={v => setApiKeys(prev => ({ ...prev, [(selectedModelData?.provider || '').toLowerCase()]: v }))}
                      />
                    )}
                  </div>
                </motion.div>
              )}

              {!isPaidSelected && (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                  <Shield size={14} className="text-emerald-400 shrink-0" />
                  <p className="text-xs text-emerald-300/80">Free model — no API key needed. Powered by the same brain as Claude.</p>
                </div>
              )}
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t border-white/5">
              <button onClick={() => setStep('followup')} className="px-6 py-3 rounded-xl border border-white/10 text-sm text-white/50 hover:bg-white/5">
                Back
              </button>
              <button
                onClick={handleDeploy}
                disabled={isPaidSelected && !Object.values(apiKeys).some(Boolean)}
                className="relative group text-sm font-semibold"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-xl blur opacity-60 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-[#050505] text-white px-8 py-3 rounded-[10px] group-hover:bg-black transition-colors flex items-center gap-2">
                  <Zap size={14} /> Hire {name || 'Employee'}
                </div>
              </button>
            </div>
          </motion.div>
        )}

        {/* ── Step: Deploying ───────────────────────────── */}
        {step === 'deploying' && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="flex justify-center gap-1.5 mb-6">
              <div className="w-2.5 h-2.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2.5 h-2.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2.5 h-2.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <p className="text-xl font-bold tracking-tight">Building <span className="text-violet-300">{name || 'Employee'}</span>...</p>
            <p className="text-sm text-white/40 mt-1 max-w-md mx-auto">Configuring model, connecting MCP tools, setting up workspace</p>
            <div className="w-80 space-y-2 mt-8">
              {[
                { label: 'Creating AI profile', detail: 'Setting up identity, skills, and preferences...' },
                { label: 'Configuring model', detail: `Selected ${selectedModelData?.name || 'model'} with optimal parameters...` },
                { label: `Connecting ${selectedMcpIds.length} MCP tools`, detail: 'Establishing integrations, authenticating services...' },
                { label: 'Setting up workspace', detail: 'Preparing agent profile, activity feed, and tools...' },
              ].map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
                    i < 2
                      ? 'bg-emerald-500/5 border-emerald-500/15'
                      : i === 2
                        ? 'bg-violet-500/10 border-violet-500/25'
                        : 'bg-white/[0.02] border-white/[0.06]'
                  }`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    i < 2 ? 'bg-emerald-500/20' : i === 2 ? 'bg-violet-500/20' : 'bg-white/5'
                  }`}>
                    {i < 2 ? (
                      <CheckCircle2 size={12} className="text-emerald-400" />
                    ) : i === 2 ? (
                      <div className="w-2.5 h-2.5 rounded-full bg-violet-400 animate-pulse" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-white/20" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-medium ${i < 2 ? 'text-emerald-300/80' : i === 2 ? 'text-violet-300/80' : 'text-white/40'}`}>{s.label}</p>
                    <p className={`text-[9px] ${i < 2 ? 'text-emerald-400/40' : i === 2 ? 'text-violet-400/60' : 'text-white/20'} truncate`}>{s.detail}</p>
                  </div>
                </motion.div>
              ))}
            </div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-[10px] text-white/15 mt-8"
            >
              This usually takes a few seconds
            </motion.p>
          </div>
        )}

        {/* ── Step: Done ────────────────────────────────── */}
        {!thinkingPhase && step === 'done' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-16">
            <div className="relative mb-8">
              <motion.div className="absolute inset-0 rounded-full bg-emerald-500/20" animate={{ scale: 2, opacity: 0 }} transition={{ duration: 1.5, repeat: Infinity }} />
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500/30 to-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center">
                <CheckCircle2 size={48} className="text-emerald-400" />
              </motion.div>
            </div>
            <h2 className="text-3xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-emerald-300 to-emerald-200 bg-clip-text text-transparent">{name || 'Employee'}</span> is Live!
            </h2>
            <p className="text-sm text-white/40 mt-2">Redirecting to workspace...</p>
            <motion.div className="mt-6 h-1 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 origin-left w-40"
              initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 2.5, ease: 'linear' }} />
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ApiKeyInput({ label, placeholder, value, onChange }: {
  label: string; placeholder: string; value: string; onChange: (v: string) => void;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1">
      <label className="text-[11px] font-medium text-white/50">{label}</label>
      <div className="relative">
        <input type={show ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 pr-10 text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-violet-500/40 font-mono" />
        <button type="button" onClick={() => setShow(!show)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50" tabIndex={-1}>
          <Globe size={14} />
        </button>
      </div>
    </div>
  );
}
