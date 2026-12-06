import React from 'react';
import { useThemeContext } from './ThemeProvider';

interface ThemedPanelProps {
  children: React.ReactNode;
  className?: string;
}

export function ThemedPanel({ children, className = '' }: ThemedPanelProps) {
  const { theme } = useThemeContext();
  
  return (
    <div
      className={`themed-panel ${className}`}
      style={{
        background: theme.card.background,
        border: theme.card.border,
        borderRadius: theme.card.borderRadius,
        boxShadow: theme.card.shadow,
        padding: theme.layout.cardPadding,
        transition: `all ${theme.animation.duration} ${theme.animation.easing}`,
      }}
    >
      {children}
    </div>
  );
}
