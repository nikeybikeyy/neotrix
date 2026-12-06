import React from 'react';
import { motion } from 'motion/react';
import { Bot, Shield } from 'lucide-react';
import { AuthFormTemplate } from '@/features/authentication/components/auth-form-template';

const STEPS = [
  { number: 1, text: 'Register your identity', active: true },
  { number: 2, text: 'Configure your studio', active: false },
  { number: 3, text: 'Finalize your profile', active: false },
];

const StepItem = ({ number, text, active }: { number: number; text: string; active: boolean }) => (
  <div className="flex items-center gap-3 group cursor-pointer">
    <div
      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${
        active
          ? 'bg-white text-black border border-white shadow-[0_0_12px_rgba(255,255,255,0.15)]'
          : 'bg-[#1A1A1A] text-white/40 border-none'
      }`}
    >
      {number}
    </div>
    <span
      className={`text-sm tracking-wide transition-all duration-300 ${
        active ? 'text-white font-medium' : 'text-white/30'
      }`}
    >
      {text}
    </span>
    {active && (
      <div className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] shadow-[0_0_6px_#7C3AED]" />
    )}
  </div>
);

const SignUpPage: React.FC = () => {
  return (
    <main className="flex min-h-screen w-full bg-[#050505] selection:bg-[#7C3AED]/30 p-2 transition-all duration-500 lg:h-screen lg:overflow-hidden lg:p-4">
      {/* ── Left Column — Hero ─────────────────────────────────── */}
      <div className="hidden lg:flex relative w-[52%] flex-col items-center justify-end pb-32 px-12 rounded-3xl overflow-hidden shadow-2xl h-full bg-[#050505]">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[50%] bg-[#7C3AED]/20 rounded-full blur-[120px] opacity-60" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[40%] bg-[#A855F7]/15 rounded-full blur-[100px] opacity-40" />
        <div className="absolute top-[30%] right-[5%] w-[20%] h-[30%] bg-[#8B5CF6]/10 rounded-full blur-[80px] opacity-30" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
        <div className="absolute bottom-0 left-0 right-0 h-[70%] bg-gradient-to-t from-[#0B0C10]/90 via-[#0B0C10]/40 to-transparent" />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, staggerChildren: 0.15, delayChildren: 0.2 }}
          className="relative z-10 w-full max-w-xs space-y-8"
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#A855F7] flex items-center justify-center shadow-[0_0_16px_rgba(124,58,237,0.3)]">
              <Bot size={20} className="text-white" />
            </div>
            <span className="text-xl font-semibold tracking-tight text-white">Neotrix</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-3"
          >
            <h1 className="text-4xl font-medium tracking-tight text-white whitespace-nowrap">Join Neotrix</h1>
            <p className="text-white/60 text-sm leading-relaxed px-1">
              Follow these 3 quick phases to activate your space.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-4"
          >
            {STEPS.map((step) => (
              <StepItem key={step.number} {...step} />
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="pt-4 border-t border-white/5"
          >
            <div className="flex items-center gap-2 text-white/30 text-xs">
              <Shield size={12} />
              Enterprise-grade security &bull; SOC 2 compliant
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* ── Right Column — AuthFormTemplate ────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center py-12 lg:py-6 px-4 sm:px-12 lg:px-16 xl:px-24 overflow-y-auto lg:overflow-hidden">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="w-full max-w-xl"
        >
          <div className="flex lg:hidden items-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#A855F7] flex items-center justify-center">
              <Bot size={18} className="text-white" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-white">Neotrix</span>
          </div>

          <AuthFormTemplate form="signup" />
        </motion.div>
      </div>
    </main>
  );
};

SignUpPage.displayName = 'SignUpPage';
export { SignUpPage };
