import React from 'react';
import { useThemeContext } from './ThemeProvider';

interface ThemedPanelHeaderProps {
  title: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
}

export function ThemedPanelHeader({ title, icon, actions }: ThemedPanelHeaderProps) {
  const { theme } = useThemeContext();

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '12px',
        paddingBottom: '8px',
        borderBottom: theme.card.headerBorder || 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {icon && (
          <span style={{ color: theme.colors.accent, display: 'flex', alignItems: 'center' }}>
            {icon}
          </span>
        )}
        <h3
          style={{
            margin: 0,
            fontFamily: `var(--theme-font-display, ${theme.fonts.display})`,
            fontSize: '14px',
            fontWeight: 600,
            color: theme.colors.text,
            letterSpacing: '-0.01em',
          }}
        >
          {title}
        </h3>
      </div>
      {actions && <div style={{ display: 'flex', gap: '4px' }}>{actions}</div>}
    </div>
  );
}
