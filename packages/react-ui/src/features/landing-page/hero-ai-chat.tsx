import React, { useState, useEffect } from 'react';
import { Bot, Sparkles, Send, Loader2, Workflow, Layers, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { authenticationSession } from '@/lib/authentication-session';

const INITIAL_GREETING = "What can I help you build today?";

export function HeroAIChat() {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState('');
  const [generationMessage, setGenerationMessage] = useState('');
  const [displayedGreeting, setDisplayedGreeting] = useState('');
  const [buildState, setBuildState] = useState<'idle' | 'analyzing' | 'planning' | 'designing' | 'generating' | 'preparing' | 'ready'>('idle');

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index <= INITIAL_GREETING.length) {
        setDisplayedGreeting(INITIAL_GREETING.slice(0, index));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 40);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || buildState !== 'idle') return;
    
    // User must be logged in to generate in the real app, but let's just 
    // redirect them to sign-up immediately if they aren't, to save AI tokens.
    if (!authenticationSession.isLoggedIn()) {
      navigate('/sign-up');
      return;
    }

    setBuildState('analyzing');
    setGenerationMessage('Analyzing your request...');

    try {
      const response = await fetch('/api/v1/neotrix/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authenticationSession.getToken()}`
        },
        body: JSON.stringify({ prompt })
      });

      if (!response.ok) {
        throw new Error(`Generation failed: ${response.status}`);
      }
      
      if (!response.body) throw new Error('No response body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let workflowId = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            if (dataStr === '[DONE]') continue;
            
            try {
              const data = JSON.parse(dataStr);
              if (data.type === 'progress') {
                setBuildState(data.stage);
                if (data.message) setGenerationMessage(data.message);
              } else if (data.type === 'result') {
                workflowId = data.flowId || data.id;
              } else if (data.type === 'error') {
                throw new Error(data.message);
              }
            } catch (err) {
              console.error('Error parsing SSE:', err);
            }
          }
        }
      }

      if (workflowId) {
        setBuildState('ready');
        setGenerationMessage('Workflow ready! Opening builder...');
        setTimeout(() => {
          navigate(`/flows/${workflowId}`);
        }, 1200);
      } else {
        throw new Error('No workflow ID returned');
      }

    } catch (error) {
      console.error('Workflow generation error:', error);
      setBuildState('idle');
      setGenerationMessage('Generation failed. Please try again.');
    }
  };

  if (buildState !== 'idle') {
    return (
      <div className="w-full flex justify-center py-8">
        <div className="flex flex-col items-center max-w-[400px] w-full gap-6">
          {/* Status Indicator */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600/20 to-indigo-700/20 flex flex-col items-center justify-center border border-violet-500/30 shadow-[0_0_30px_rgba(139,92,246,0.3)] bg-zinc-900/50 backdrop-blur-md">
            {buildState === 'ready' ? (
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            ) : (
              <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
            )}
          </div>
          
          <div className="text-center space-y-4 w-full">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-zinc-900/60 border border-zinc-800 transition-colors">
              <Bot className={`w-5 h-5 ${buildState === 'analyzing' ? 'text-violet-400 animate-pulse' : 'text-zinc-500'}`} />
              <span className={`text-sm font-medium ${buildState === 'analyzing' ? 'text-zinc-200' : 'text-zinc-500'}`}>{buildState === 'analyzing' ? generationMessage : 'Analysis complete'}</span>
              {buildState !== 'analyzing' && <CheckCircle2 className="w-4 h-4 text-emerald-500 ml-auto" />}
            </div>
            {(buildState === 'planning' || buildState === 'designing' || buildState === 'generating' || buildState === 'preparing' || buildState === 'ready') && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-zinc-900/60 border border-zinc-800">
                <Workflow className={`w-5 h-5 ${(buildState === 'planning' || buildState === 'designing') ? 'text-fuchsia-400 animate-pulse' : 'text-zinc-500'}`} />
                <span className={`text-sm font-medium ${(buildState === 'planning' || buildState === 'designing') ? 'text-zinc-200' : 'text-zinc-500'}`}>{(buildState === 'planning' || buildState === 'designing') ? generationMessage : 'Architecture planned'}</span>
                {(buildState !== 'planning' && buildState !== 'designing') && <CheckCircle2 className="w-4 h-4 text-emerald-500 ml-auto" />}
              </div>
            )}
            {(buildState === 'generating' || buildState === 'preparing' || buildState === 'ready') && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-zinc-900/60 border border-zinc-800">
                <Layers className={`w-5 h-5 ${(buildState === 'generating' || buildState === 'preparing') ? 'text-cyan-400 animate-pulse' : 'text-zinc-500'}`} />
                <span className={`text-sm font-medium ${(buildState === 'generating' || buildState === 'preparing') ? 'text-zinc-200' : 'text-zinc-500'}`}>{(buildState === 'generating' || buildState === 'preparing') ? generationMessage : 'Nodes generated'}</span>
                {(buildState !== 'generating' && buildState !== 'preparing') && <CheckCircle2 className="w-4 h-4 text-emerald-500 ml-auto" />}
              </div>
            )}
            {buildState === 'ready' && (
              <div className="flex items-center justify-center pt-4">
                <span className="text-emerald-400 font-semibold animate-pulse">{generationMessage || 'Routing to builder...'}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600/10 to-indigo-700/10 flex items-center justify-center mb-6 border border-violet-500/20 shadow-inner">
        <Sparkles className="w-8 h-8 text-violet-400/90" />
      </div>
      <h2 className="text-2xl md:text-3xl font-bold text-zinc-100 mb-8 min-h-[40px]">
        {displayedGreeting}
        <span className="w-2 h-6 bg-violet-500 inline-block align-middle ml-1 animate-pulse"></span>
      </h2>
      
      <form onSubmit={handleSubmit} className="w-full max-w-2xl relative flex items-center mx-auto transition-all group focus-within:scale-[1.01] duration-300">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. Create a flow that routes high-priority Zendesk tickets to Slack and translates them from Spanish to English."
          className="w-full bg-zinc-900/80 text-zinc-200 text-sm md:text-base placeholder:text-zinc-500 border border-zinc-700/60 rounded-2xl py-4 pl-5 pr-14 min-h-[80px] max-h-[160px] resize-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all shadow-inner"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />
        <button
          type="submit"
          disabled={!prompt.trim()}
          className="absolute right-3 bottom-4 w-10 h-10 flex items-center justify-center rounded-xl bg-violet-600 text-white disabled:bg-zinc-800 disabled:text-zinc-600 transition-all hover:bg-violet-500 shadow-md"
        >
          <Send className="w-4 h-4 translate-x-[-1px] translate-y-[1px]" />
        </button>
      </form>
      
      <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-2xl mx-auto">
        {["Summarize RSS to Notion", "Stripe payment to Email", "Discord moderation bot"].map((suggestion) => (
          <button
            key={suggestion}
            onClick={() => setPrompt(suggestion)}
            className="px-4 py-2 bg-zinc-800/40 hover:bg-zinc-800/80 border border-zinc-700/50 rounded-lg text-xs md:text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </>
  );
}
