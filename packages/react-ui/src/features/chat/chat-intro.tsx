import React from 'react';

import { ChatUIResponse } from '@neotrix/shared';

interface ChatIntroProps {
  chatUI: ChatUIResponse | null | undefined;
  botName: string;
}

export function ChatIntro({ chatUI, botName }: ChatIntroProps) {
  return (
    <div className="flex items-center justify-center py-12 px-4 font-bold h-full">
      <div className="flex flex-col items-center gap-4 max-w-lg text-center">
        <div className="relative flex items-center justify-center p-1 rounded-2xl bg-gradient-to-br from-primary/30 to-[#00E5CC]/30 border border-white/5 shadow-2xl backdrop-blur-xl group transition-all duration-300 hover:scale-105">
          <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
          <img
            src={chatUI?.platformLogoUrl || 'data:image/svg+xml;utf8,<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
            alt="Bot Avatar"
            className="w-16 h-16 rounded-xl object-cover bg-card z-10"
          />
        </div>
        
        <div className="flex flex-col items-center gap-2 mt-4">
          <h1 className="text-3xl font-black font-syne tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-foreground to-muted-foreground animate-fade-in-up">
            Hi, I'm {botName}
          </h1>
          <p className="text-sm font-space text-muted-foreground leading-relaxed animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            How can I help you accelerate your workflow today?
          </p>
        </div>
      </div>
    </div>
  );
}
