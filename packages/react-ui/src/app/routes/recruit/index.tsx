import React, { useState, useRef, useEffect } from 'react';
import { useNova, NovaMessage } from '@/hooks/useNova';
import { Bot, User, Sparkles, Send, Loader2, ArrowRight, Plug, Command, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api';
import { useNavigate, useLocation } from 'react-router-dom';

const RecruitPage: React.FC = () => {
  const { sendMessage, isTyping, extractConfig, extractedConfig, isExtracting } = useNova();
  const [messages, setMessages] = useState<NovaMessage[]>([]);
  const [input, setInput] = useState('');
  const [isDeploying, setIsDeploying] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const initialPrompt = searchParams.get('prompt');
    
    if (initialPrompt && messages.length === 0) {
      setMessages([
        { role: 'user', content: initialPrompt, timestamp: new Date().toISOString() }
      ]);
      sendMessage({ message: initialPrompt, history: [] }).then(res => {
        setMessages(prev => [...prev, res]);
      });
      window.history.replaceState({}, document.title, location.pathname);
    } else if (messages.length === 0) {
      setMessages([
        {
          role: 'assistant',
          content: "Hello! I'm Nova. I can help you build an intelligent AI agent perfectly suited for your workspace. What kind of workflows do you need automated?",
          timestamp: new Date().toISOString()
        }
      ]);
    }
  }, [messages.length, sendMessage, location]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Trigger extraction logic automatically
  useEffect(() => {
    const userMsgs = messages.filter(m => m.role === 'user');
    const lastMsg = messages[messages.length - 1];
    
    const extractionReady = lastMsg?.role === 'assistant' && 
      (lastMsg.content.includes("I have enough") || lastMsg.content.includes("generate your agent config"));

    if (extractionReady || (userMsgs.length >= 3 && lastMsg?.role === 'assistant')) {
      extractConfig(messages);
    }
  }, [messages, extractConfig]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping || isExtracting) return;

    const userMessage: NovaMessage = { role: 'user', content: input, timestamp: new Date().toISOString() };
    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setInput('');

    try {
      const response = await sendMessage({ message: input, history: messages });
      setMessages(prev => [...prev, response]);
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm having a bit of trouble connecting to my central matrix right now. Could you wait a moment and try again?",
        timestamp: new Date().toISOString()
      }]);
    }
  };

  const handleDeploy = async () => {
    if (!extractedConfig) return;
    setIsDeploying(true);
    try {
      const payload = {
        name: extractedConfig.name,
        description: "Auto-generated agent from Nova Builder",
        role: extractedConfig.role,
        status: "ACTIVE",
        systemPrompt: extractedConfig.systemPrompt,
        skills: extractedConfig.skills,
        model: "openai/gpt-4o-mini"
      };
      
      const response = await api.post<any>('/v1/neotrix/agents', payload);
      navigate(`/execution/${response.id}`);
    } catch (error) {
      console.error('Failed to create agent', error);
      setIsDeploying(false);
    }
  };

  return (
    <div className="flex h-full w-full bg-bg-primary overflow-hidden font-sans">
      
      {/* ── Left Pane: Chat (40%) ───────────────── */}
      <div className="w-[40%] flex flex-col border-r border-border bg-bg-primary relative h-full">
        <div className="px-6 py-4 border-b border-border bg-bg-elevated flex items-center gap-4 shrink-0">
          <div className="w-10 h-10 rounded-md bg-violet-light flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-violet" />
          </div>
          <div>
            <h1 className="text-base font-bold text-text-primary m-0 leading-snug">Nova Brain</h1>
            <p className="text-xs text-text-muted m-0">Tell me what to build</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6" ref={scrollRef}>
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
               {msg.role !== 'system' && (
                 <>
                  <div className={`w-8 h-8 rounded-md shrink-0 flex items-center justify-center mt-1 ${msg.role === 'user' ? 'bg-bg-elevated border border-border' : 'bg-accent-light'}`}>
                    {msg.role === 'user' ? <User className="w-4 h-4 text-text-muted" /> : <Bot className="w-4 h-4 text-accent" />}
                  </div>
                  <div className={`p-4 rounded-xl text-[14px] leading-relaxed shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-text-primary text-bg-primary rounded-tr-sm' 
                      : 'bg-bg-elevated border border-border text-text-primary rounded-tl-sm'
                  }`}>
                    {msg.content}
                  </div>
                 </>
               )}
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-3 max-w-[85%]">
              <div className="w-8 h-8 rounded-md shrink-0 flex items-center justify-center mt-1 bg-accent-light">
                <Bot className="w-4 h-4 text-accent" />
              </div>
              <div className="bg-bg-elevated border border-border text-text-muted text-sm rounded-xl rounded-tl-sm p-4 flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-accent animate-spin" />
                Processing request...
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-border bg-bg-primary shrink-0">
          <form onSubmit={handleSend} className="flex gap-2">
            <Input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. Add webhook trigger for incoming leads..."
              className="flex-1 h-12 bg-bg-sunken border-border rounded-lg px-4 text-sm"
              disabled={isTyping || isExtracting}
            />
            <Button 
              type="submit" 
              disabled={isTyping || isExtracting || !input.trim()}
              className="h-12 px-6 rounded-lg btn-primary flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>

      {/* ── Center Pane: Execution Graph (40%) ───────────────── */}
      <div className="w-[40%] flex flex-col items-center justify-center border-r border-border bg-bg-secondary relative h-full p-8 overflow-y-auto">
        <div className="absolute top-6 left-6 flex items-center gap-2 text-text-muted">
          <Zap className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-wider">Execution Canvas</span>
        </div>
        
        {isExtracting ? (
          <div className="flex flex-col items-center gap-4 animate-pulse">
            <Loader2 className="w-8 h-8 text-accent animate-spin" />
            <span className="text-sm text-text-muted font-medium">Extracting AI neural pathways...</span>
          </div>
        ) : extractedConfig?.executionSteps && extractedConfig.executionSteps.length > 0 ? (
          <div className="flex flex-col items-center w-full max-w-sm relative py-12">
            {extractedConfig.executionSteps.map((step, idx) => (
              <React.Fragment key={step.id}>
                <div 
                   className="w-full relative shadow-sm border border-[#2d2d3b] bg-[#1a1a2e] rounded-xl p-4 flex items-center gap-4 transition-transform hover:-translate-y-1"
                >
                  <div className={`w-3 h-full absolute left-0 top-0 bottom-0 rounded-l-xl opacity-80
                    ${step.type === 'trigger' ? 'bg-violet' : step.type === 'ai' ? 'bg-accent' : 'bg-[#34d399]'}`} 
                  />
                  <div className="pl-4 w-full">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-text-xmuted mb-1">
                       {step.type === 'trigger' ? 'Trigger' : step.type === 'ai' ? 'Processor' : 'Action'}
                    </span>
                    <h4 className="text-sm font-bold text-white mb-1 leading-snug">{step.label}</h4>
                    {step.integration && (
                      <span className="inline-flex items-center gap-1 text-[10px] bg-[#2d2d3b] text-text-muted px-2 py-0.5 rounded">
                        <Plug className="w-3 h-3" /> {step.integration}
                      </span>
                    )}
                  </div>
                </div>
                {idx < extractedConfig.executionSteps.length - 1 && (
                  <div className="py-4 text-[#2d2d3b]">
                     <ArrowRight className="w-5 h-5 mx-auto rotate-90" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center text-center max-w-[200px] opacity-40">
            <div className="w-16 h-16 border-2 border-dashed border-border rounded-full flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6 text-text-xmuted" />
            </div>
            <p className="text-xs text-text-muted">Graph empty. Describe your workflow to Nova to generate nodes.</p>
          </div>
        )}
      </div>

      {/* ── Right Pane: Config Panel (20%) ───────────────── */}
      <div className="w-[20%] flex flex-col bg-bg-primary h-full">
        <div className="p-6 border-b border-border bg-bg-elevated">
          <h2 className="text-sm font-bold uppercase tracking-wider text-text-muted">Configuration</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!extractedConfig && !isExtracting ? (
             <div className="text-xs text-text-xmuted text-center pt-8">
               No configuration extracted yet.
             </div>
          ) : isExtracting ? (
             <div className="text-xs text-accent font-medium flex items-center justify-center gap-2 pt-8">
               <Loader2 className="w-4 h-4 animate-spin" /> Generating Config...
             </div>
          ) : extractedConfig && (
            <div className="space-y-6 animate-in fade-in duration-500">
               <div>
                 <label className="text-xs font-bold uppercase text-text-muted flex items-center gap-2 mb-2">
                   <Command className="w-3 h-3" /> Agent Name
                 </label>
                 <div className="text-sm font-bold text-text-primary">{extractedConfig.name}</div>
               </div>

               <div>
                 <label className="text-xs font-bold uppercase text-text-muted mb-2 block">Role</label>
                 <div className="text-sm text-text-muted">{extractedConfig.role}</div>
               </div>

               <div>
                 <label className="text-xs font-bold uppercase text-text-muted flex items-center gap-2 mb-2">
                   <Plug className="w-3 h-3" /> Integrations
                 </label>
                 <div className="flex flex-wrap gap-2">
                   {extractedConfig.skills.map((skill, idx) => (
                     <span key={idx} className="bg-bg-secondary border border-border text-[10px] px-2 py-1 rounded-sm font-medium text-text-primary">
                       {skill}
                     </span>
                   ))}
                 </div>
               </div>

               <div>
                 <label className="text-xs font-bold uppercase text-text-muted mb-2 block">System Prompt</label>
                 <div className="bg-bg-sunken border border-border rounded-md p-3 text-[11px] text-text-muted leading-relaxed font-mono max-h-[200px] overflow-y-auto w-full break-words">
                   {extractedConfig.systemPrompt}
                 </div>
               </div>
            </div>
          )}
        </div>

        <div className="p-6 bg-bg-elevated border-t border-border mt-auto">
          <button 
            className="btn btn-primary w-full flex justify-center py-2.5" 
            disabled={!extractedConfig || isExtracting || isDeploying}
            onClick={handleDeploy}
          >
            {isDeploying ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />} 
            {isDeploying ? 'Deploying...' : 'Deploy Agent'}
          </button>
        </div>
      </div>

    </div>
  );
};

export { RecruitPage };
