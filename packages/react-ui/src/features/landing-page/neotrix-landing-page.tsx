import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView } from 'motion/react';
import {
  Bot, Sparkles, Zap, ArrowRight, Cpu, Plug,
  Mail, MessageSquare, Database, CreditCard, Github,
  ChevronRight, Globe, Shield, Play, CheckCircle2,
  Rocket, Layers,
} from 'lucide-react';
import { authenticationSession } from '@/lib/authentication-session';

const PLACEHOLDERS = [
  'Build a real estate lead qualifier...',
  'Create a support agent for Slack...',
  'Automate invoice processing with Stripe...',
  'Draft emails and sync them to HubSpot...',
  'Monitor competitor pricing daily...',
  'Generate SEO-optimized blog posts...',
];

const integrations = [
  { icon: Mail, name: 'Gmail', color: '#EA4335' },
  { icon: MessageSquare, name: 'Slack', color: '#4A154B' },
  { icon: Database, name: 'Notion', color: '#FFFFFF' },
  { icon: CreditCard, name: 'Stripe', color: '#635BFF' },
  { icon: Github, name: 'GitHub', color: '#FFFFFF' },
  { icon: Bot, name: 'OpenAI', color: '#00A67E' },
  { icon: Globe, name: 'HubSpot', color: '#FF7A59' },
  { icon: Zap, name: 'Zapier', color: '#FF4A00' },
  { icon: Cpu, name: 'Supabase', color: '#3ECF8E' },
  { icon: Layers, name: 'Linear', color: '#5E6AD2' },
];

function SectionTitle({ label }: { label: string }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/15 mb-10">
      {label}
    </p>
  );
}

function StatCounter({ value, label, suffix = '' }: { value: number; label: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    const duration = 2000;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [isInView, value]);

  return (
    <div ref={ref} className="text-center">
      <p className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
        {count.toLocaleString()}{suffix}
      </p>
      <p className="text-sm text-white/40 mt-2">{label}</p>
    </div>
  );
}

function StepCard({ icon: Icon, step, title, desc, index }: {
  icon: React.ElementType; step: string; title: string; desc: string; index: number;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay: index * 0.15, ease: [0.16, 1, 0.3, 1] }}
      className="relative group"
    >
      <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-white/[0.06] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      <div className="relative bg-[#0B0C10]/60 backdrop-blur-sm border border-white/[0.06] rounded-2xl p-6 text-left h-full">
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-4">
          <Icon size={16} className="text-violet-400" />
        </div>
        <span className="text-[10px] font-bold text-violet-400/80 tracking-widest">{step}</span>
        <h3 className="text-base font-semibold mt-2 text-white/90">{title}</h3>
        <p className="text-sm text-white/40 mt-2 leading-relaxed">{desc}</p>
      </div>
    </motion.div>
  );
}

function FeatureCard({ icon: Icon, title, desc, gradient, border, iconBg, iconColor, index }: {
  icon: React.ElementType; title: string; desc: string; gradient: string; border: string; iconBg: string; iconColor: string; index: number;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4, scale: 1.01 }}
      className={`bg-gradient-to-b ${gradient} border ${border} rounded-2xl p-5 text-left`}
    >
      <div className={`w-10 h-10 rounded-xl ${iconBg} border ${border} flex items-center justify-center mb-3`}>
        <Icon size={18} className={iconColor} />
      </div>
      <h3 className="text-sm font-semibold text-white/90">{title}</h3>
      <p className="text-xs text-white/40 mt-1.5 leading-relaxed">{desc}</p>
    </motion.div>
  );
}

function AnimatedTerminal() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [visibleLines, setVisibleLines] = useState(0);
  const lines = [
    { icon: 'prompt', text: 'neotrix build "Sales lead qualifier for real estate"', color: 'text-violet-400' },
    { icon: 'spinner', text: 'Analyzing request...', color: 'text-violet-400/80' },
    { icon: 'chevron', text: 'Creating execution plan', color: 'text-violet-400/80' },
    { icon: 'check', text: 'Searching real estate databases', color: 'text-emerald-400/80' },
    { icon: 'check', text: 'Connecting to HubSpot CRM', color: 'text-emerald-400/80' },
    { icon: 'check', text: 'Building lead scoring model', color: 'text-emerald-400/80' },
    { icon: 'check', text: 'Deploying scoring pipeline', color: 'text-emerald-400/80' },
    { icon: 'sparkle', text: 'Agent deployed! 4 tools connected.', color: 'text-emerald-400' },
  ];

  useEffect(() => {
    if (!isInView) return;
    setVisibleLines(0);
    const timer = setInterval(() => {
      setVisibleLines(prev => {
        if (prev >= lines.length) { clearInterval(timer); return prev; }
        return prev + 1;
      });
    }, 350);
    return () => clearInterval(timer);
  }, [isInView]);

  return (
    <div ref={ref} className="relative rounded-2xl overflow-hidden border border-white/[0.06] bg-[#08090C] shadow-2xl">
      <div className="flex items-center gap-2 px-5 py-3 border-b border-white/[0.06] bg-[#050505]/80">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
        </div>
        <span className="text-[10px] text-white/20 font-mono ml-2">~/agent-execution</span>
      </div>
      <div className="p-5 font-mono text-[11px] space-y-2 leading-relaxed min-h-[260px]">
        {lines.slice(0, visibleLines).map((line, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className={`flex items-center gap-2 ${line.color}`}
          >
            {line.icon === 'prompt' && <span className="text-white/30">$</span>}
            {line.icon === 'spinner' && <Spinner size={10} />}
            {line.icon === 'chevron' && <ChevronRight size={10} />}
            {line.icon === 'check' && <CheckCircle2 size={10} />}
            {line.icon === 'sparkle' && <Sparkles size={10} />}
            <span>{line.text}</span>
          </motion.div>
        ))}
        {visibleLines > 0 && visibleLines < lines.length && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="inline-block w-2 h-4 bg-violet-400/50 ml-1"
          />
        )}
      </div>
    </div>
  );
}

function Spinner({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="animate-spin">
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

function ComparisonTable() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  const rows = [
    { feature: 'Free models (no API key)', neotrix: true, others: false },
    { feature: 'Real-time agent execution view', neotrix: true, others: false },
    { feature: 'Click-to-deploy agents', neotrix: true, others: true },
    { feature: 'MCP connect (OAuth-style)', neotrix: true, others: false },
    { feature: 'BYOK for premium models', neotrix: true, others: false },
    { feature: 'Agent roster / team view', neotrix: true, others: false },
    { feature: '70+ free + premium models', neotrix: true, others: false },
    { feature: 'No vendor lock-in', neotrix: true, others: false },
    { feature: 'No credit card required', neotrix: true, others: false },
  ];

  return (
    <div ref={ref} className="w-full max-w-[800px] mx-auto">
      <div className="bg-[#0B0C10]/60 backdrop-blur-sm border border-white/[0.06] rounded-2xl overflow-hidden">
        <div className="grid grid-cols-[1fr_80px_80px_80px] gap-0 border-b border-white/[0.06]">
          <div className="px-5 py-3 text-[10px] font-semibold text-white/30 uppercase tracking-wider">Feature</div>
          <div className="px-3 py-3 text-[10px] font-semibold text-violet-400 uppercase tracking-wider text-center">Neotrix</div>
          <div className="px-3 py-3 text-[10px] font-semibold text-white/30 uppercase tracking-wider text-center">Manus</div>
          <div className="px-3 py-3 text-[10px] font-semibold text-white/30 uppercase tracking-wider text-center">Lindy</div>
        </div>
        {rows.map((row, i) => (
          <motion.div
            key={row.feature}
            initial={{ opacity: 0, x: -20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.4, delay: 0.05 * i }}
            className={`grid grid-cols-[1fr_80px_80px_80px] gap-0 items-center ${
              i < rows.length - 1 ? 'border-b border-white/[0.04]' : ''
            }`}
          >
            <div className="px-5 py-3 text-xs text-white/60">{row.feature}</div>
            <div className="px-3 py-3 text-center">
              {row.neotrix ? <CheckIcon /> : <XIcon />}
            </div>
            <div className="px-3 py-3 text-center">
              {row.others ? <CheckIcon dim /> : <XIcon />}
            </div>
            <div className="px-3 py-3 text-center">
              {row.others ? <CheckIcon dim /> : <XIcon />}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function CheckIcon({ dim }: { dim?: boolean }) {
  return (
    <svg className={`${dim ? 'text-white/20' : 'text-emerald-400'} mx-auto`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg className="text-white/10 mx-auto" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

const NeoTrixLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState('');
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoggedIn(authenticationSession.isLoggedIn());
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 80]);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % PLACEHOLDERS.length);
    }, 2500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    const token = authenticationSession.getToken();
    const qs = `?prompt=${encodeURIComponent(prompt)}`;
    navigate(token ? `/recruit${qs}` : `/sign-up${qs}`);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans antialiased selection:bg-violet-500/30 overflow-x-hidden">
      <style>{`
        @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        @keyframes glow { 0%, 100% { opacity: 0.4; } 50% { opacity: 0.8; } }
      `}</style>

      {/* ── Ambient background grid ─────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(139,92,246,0.08),transparent)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="absolute top-[20%] left-[10%] w-[40vw] h-[40vw] bg-violet-500/5 rounded-full blur-[200px]" />
        <div className="absolute bottom-[10%] right-[5%] w-[30vw] h-[30vw] bg-fuchsia-500/5 rounded-full blur-[150px]" />
      </div>

      {/* ── Topbar ─────────────────────────────────────── */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 flex items-center justify-between px-6 sm:px-12 lg:px-20 py-5 border-b border-white/5 bg-[#050505]/60 backdrop-blur-xl"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-violet-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <Bot size={20} className="text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">Neotrix</span>
        </div>
        <div className="flex items-center gap-3">
          {loggedIn ? (
            <>
              <button
                onClick={() => navigate('/dashboard')}
                className="relative group text-sm font-semibold"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-xl blur opacity-60 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-[#050505] text-white px-5 py-2.5 rounded-[10px] group-hover:bg-black transition-colors flex items-center gap-2">
                  <Bot size={14} /> Dashboard
                </div>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => navigate('/sign-in')}
                className="text-sm text-white/50 hover:text-white transition-colors px-4 py-2 rounded-xl hover:bg-white/5"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/sign-up')}
                className="relative group text-sm font-semibold"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-xl blur opacity-60 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-[#050505] text-white px-5 py-2.5 rounded-[10px] group-hover:bg-black transition-colors">
                  Get Started Free
                </div>
              </button>
            </>
          )}
        </div>
      </motion.header>

      {/* ── Hero ─────────────────────────────────────────── */}
      <motion.div
        ref={heroRef}
        style={{ scale: heroScale, opacity: heroOpacity, y: heroY }}
        className="relative z-10"
      >
        <div className="flex flex-col items-center px-6 pt-24 sm:pt-32 pb-20 text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative mb-8"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-violet-500/10 rounded-full blur-md" />
            <div className="relative flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10">
              <div className="relative">
                <Sparkles size={12} className="text-violet-400" />
                <div className="absolute inset-0 bg-violet-400 rounded-full blur-sm" style={{ animation: 'glow 3s ease-in-out infinite' }} />
              </div>
              <span className="text-[11px] font-semibold text-white/50 uppercase tracking-wider">
                v2.0 — <span className="text-emerald-400">Free</span> models &bull; BYOK for premium
              </span>
            </div>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="text-[clamp(36px,8vw,88px)] font-bold tracking-tight leading-[1.02] max-w-[860px]"
          >
            <span className="text-white/95">Build AI agents.</span>
            <br />
            <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-violet-200 bg-clip-text text-transparent">
              No code. Free models.
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 text-base sm:text-lg text-white/40 max-w-[560px] leading-relaxed"
          >
            Describe what you need. Neotrix plans, builds, and deploys your agent in seconds — with <span className="text-white/70">real-time execution you can watch</span>.
          </motion.p>

          {/* Prompt Input */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handlePromptSubmit}
            className="relative mt-10 w-full max-w-[580px] group"
          >
            <div className="absolute -inset-[2px] bg-gradient-to-r from-violet-500/30 via-fuchsia-500/30 to-violet-500/30 rounded-2xl opacity-0 group-focus-within:opacity-100 transition-opacity blur-md" />
            <div className="relative flex items-center gap-2 bg-[#0B0C10]/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-2 group-focus-within:border-violet-500/40 transition-all">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onFocus={() => setIsPaused(true)}
                onBlur={() => setIsPaused(false)}
                placeholder={PLACEHOLDERS[placeholderIdx]}
                className="flex-1 bg-transparent border-none outline-none px-4 py-3 text-sm text-white placeholder:text-white/15"
              />
              <button
                type="submit"
                className="relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold overflow-hidden group/btn"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-fuchsia-600" />
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500 to-fuchsia-500 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                <span className="relative flex items-center gap-2 text-white">
                  Generate <ArrowRight size={14} />
                </span>
              </button>
            </div>
          </motion.form>

          {/* Trust line */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.65 }}
            className="mt-6 flex items-center gap-4 text-xs text-white/20"
          >
            <span className="flex items-center gap-1.5"><Cpu size={11} /> Free models — $0</span>
            <span className="w-1 h-1 rounded-full bg-white/10" />
            <span className="flex items-center gap-1.5"><Shield size={11} /> Your keys stay local</span>
            <span className="w-1 h-1 rounded-full bg-white/10" />
            <span className="flex items-center gap-1.5"><Zap size={11} /> No credit card</span>
          </motion.div>
        </div>
      </motion.div>

      {/* ── Value Props Section ─────────────────────────── */}
      <SectionWrapper>
        <SectionTitle label="Why Neotrix" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 text-center">
          <div>
            <p className="text-4xl sm:text-5xl font-bold tracking-tight text-white">100%</p>
            <p className="text-sm text-white/40 mt-2">Free forever — no credit card</p>
          </div>
          <div>
            <p className="text-4xl sm:text-5xl font-bold tracking-tight text-white">BYOK</p>
            <p className="text-sm text-white/40 mt-2">Bring your own API key</p>
          </div>
          <div>
            <p className="text-4xl sm:text-5xl font-bold tracking-tight text-white">MCP</p>
            <p className="text-sm text-white/40 mt-2">Open protocol — no lock-in</p>
          </div>
          <div>
            <p className="text-4xl sm:text-5xl font-bold tracking-tight text-white">Real-time</p>
            <p className="text-sm text-white/40 mt-2">Watch agents execute live</p>
          </div>
        </div>
      </SectionWrapper>

      {/* ── How It Works ─────────────────────────────────── */}
      <SectionWrapper>
        <SectionTitle label="How it works — 3 steps" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-[960px] mx-auto">
          <StepCard icon={MessageSquare} step="01" title="Describe" desc="Tell your agent what to do in plain English. No training data, no configuration." index={0} />
          <StepCard icon={Play} step="02" title="Watch it build" desc="See the agent think, plan, and execute in real-time — like watching a developer at work." index={1} />
          <StepCard icon={Rocket} step="03" title="Deploy & scale" desc="Agent goes live instantly. Monitor runs, success rate, and connect more tools." index={2} />
        </div>
      </SectionWrapper>

      {/* ── Live Demo Section ────────────────────────────── */}
      <SectionWrapper>
        <div className="max-w-[860px] mx-auto text-center mb-12">
          <SectionTitle label="See it in action" />
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white/90">
            Watch an agent <span className="text-transparent bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text">build itself</span>
          </h2>
          <p className="text-sm text-white/40 mt-3 max-w-[500px] mx-auto">
            Type a prompt. The agent plans, executes tools, writes code, and deploys — all visible in real-time.
          </p>
        </div>
        <div className="max-w-[680px] mx-auto">
          <AnimatedTerminal />
        </div>
      </SectionWrapper>

      {/* ── Features Grid ─────────────────────────────────── */}
      <SectionWrapper>
        <SectionTitle label="Everything you need" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-[960px] mx-auto">
          <FeatureCard icon={Cpu} title="Free models" desc="Gemini Flash, LLaMA 3, Mistral at $0. Premium via BYOK." gradient="from-emerald-500/10 to-emerald-500/5" border="border-emerald-500/10" iconBg="bg-emerald-500/10" iconColor="text-emerald-400" index={0} />
          <FeatureCard icon={Plug} title="MCP Connect" desc="Plug in any MCP server. One-click OAuth-style connection." gradient="from-violet-500/10 to-violet-500/5" border="border-violet-500/10" iconBg="bg-violet-500/10" iconColor="text-violet-400" index={1} />
          <FeatureCard icon={Zap} title="Real-time execution" desc="Watch your agent think, plan, and execute — like opencode in the browser." gradient="from-fuchsia-500/10 to-fuchsia-500/5" border="border-fuchsia-500/10" iconBg="bg-fuchsia-500/10" iconColor="text-fuchsia-400" index={2} />
          <FeatureCard icon={Shield} title="Your keys, your data" desc="BYOK for premium models. No vendor lock-in. Your data stays yours." gradient="from-amber-500/10 to-amber-500/5" border="border-amber-500/10" iconBg="bg-amber-500/10" iconColor="text-amber-400" index={3} />
        </div>
      </SectionWrapper>

      {/* ── Comparison Section ──────────────────────────────── */}
      <SectionWrapper>
        <div className="max-w-[800px] mx-auto text-center mb-12">
          <SectionTitle label="The Neotrix difference" />
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white/90">
            More capability. <span className="text-transparent bg-gradient-to-r from-emerald-300 to-violet-300 bg-clip-text">Zero cost.</span>
          </h2>
          <p className="text-sm text-white/40 mt-3 max-w-[500px] mx-auto">
            No other platform gives you real-time agent execution, free models, and MCP connectivity — let alone all three for $0.
          </p>
        </div>
        <ComparisonTable />
      </SectionWrapper>

      {/* ── MCP Section ─────────────────────────────────────── */}
      <SectionWrapper>
        <div className="max-w-[860px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <SectionTitle label="Open. Extensible. Yours." />
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white/90 leading-tight">
              Connect anything via <span className="text-transparent bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text">MCP</span>
            </h2>
            <p className="text-sm text-white/40 mt-4 leading-relaxed">
              The Model Context Protocol lets you plug any tool, API, or data source into your agents — just like opencode connects to your codebase.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                'Connect Slack, Notion, Stripe in one click',
                'Build custom MCP servers for proprietary data',
                'OAuth-style flow — no config files, no YAML',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-white/50">
                  <CheckCircle2 size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 rounded-2xl blur-2xl" />
            <div className="relative bg-[#0B0C10]/80 border border-white/[0.06] rounded-2xl p-8">
              <div className="space-y-4">
                {[
                  { name: 'Slack', status: 'connected' },
                  { name: 'HubSpot', status: 'connected' },
                  { name: 'Stripe', status: 'connected' },
                  { name: 'Notion', status: 'disconnected', action: 'Connect' },
                ].map((item) => (
                  <div key={item.name} className="flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${item.status === 'connected' ? 'bg-emerald-400' : 'bg-white/20'}`} />
                      <span className="text-sm text-white/70">{item.name}</span>
                    </div>
                    {item.status === 'connected' ? (
                      <span className="text-[10px] text-emerald-400/80">Connected</span>
                    ) : (
                      <button className="text-[10px] text-violet-400 hover:text-violet-300 font-medium">Connect</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </SectionWrapper>

      {/* ── Integrations Marquee ───────────────────────────── */}
      <SectionWrapper>
        <SectionTitle label="Connects with 40+ platforms" />
        <div className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="flex gap-16 animate-[marquee_25s_linear_infinite] min-w-max">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex gap-16">
                {integrations.map((p) => (
                  <div key={`${i}-${p.name}`} className="flex items-center gap-3 text-white/20 hover:text-white/50 transition-colors cursor-default">
                    <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center">
                      <p.icon size={14} style={{ color: p.color }} />
                    </div>
                    <span className="text-sm font-medium">{p.name}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </SectionWrapper>

      {/* ── CTA ───────────────────────────────────────────── */}
      <SectionWrapper>
        <div className="text-center max-w-[600px] mx-auto">
          <SectionTitle label="Ready to build?" />
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-white/90">
            Build your first agent.<br />
            <span className="text-transparent bg-gradient-to-r from-violet-300 via-fuchsia-300 to-violet-200 bg-clip-text">
              It's free. Seriously.
            </span>
          </h2>
          <p className="text-sm text-white/40 mt-4 max-w-[400px] mx-auto">
            Free models, no credit card, zero lock-in. If you want premium models, bring your own API key — we never charge.
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/sign-up')}
            className="relative group mt-8 inline-block"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-violet-500 rounded-2xl blur-lg opacity-60 group-hover:opacity-100 transition-opacity" style={{ animation: 'glow 4s ease-in-out infinite' }} />
            <div className="relative bg-[#050505] text-white text-base font-semibold px-10 py-4 rounded-2xl border border-white/10 hover:bg-black transition-colors flex items-center gap-2">
              Start Building — Free <ArrowRight size={16} />
            </div>
          </motion.button>
          <p className="text-xs text-white/15 mt-4 flex items-center justify-center gap-1.5">
            <Cpu size={11} /> Free models included &bull; No credit card &bull; 2-minute setup
          </p>
        </div>
      </SectionWrapper>

      {/* ── Footer ─────────────────────────────────────────── */}
      <footer className="relative z-10 border-t border-white/5 py-8 px-6 sm:px-12 bg-[#050505]/80 backdrop-blur-md">
        <div className="max-w-[960px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Bot size={14} className="text-violet-400" />
            <span className="text-sm font-bold tracking-tight text-white/40">Neotrix</span>
          </div>
          <div className="flex items-center gap-6">
            {loggedIn && (
              <span onClick={() => navigate('/dashboard')} className="text-xs text-white/20 hover:text-white/40 transition-colors cursor-pointer">Dashboard</span>
            )}
            <span className="text-xs text-white/20 hover:text-white/40 transition-colors cursor-pointer">Docs</span>
            <span className="text-xs text-white/20 hover:text-white/40 transition-colors cursor-pointer">GitHub</span>
            <span className="text-xs text-white/20 hover:text-white/40 transition-colors cursor-pointer">Status</span>
          </div>
          <p className="text-xs text-white/15">
            &copy; {new Date().getFullYear()} Neotrix Systems. 100% free. Zero setup.
          </p>
        </div>
      </footer>
    </div>
  );
};

function SectionWrapper({ children }: { children: React.ReactNode }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 flex flex-col items-center px-6 py-28 sm:py-36"
    >
      {children}
    </motion.section>
  );
}

export default NeoTrixLandingPage;
