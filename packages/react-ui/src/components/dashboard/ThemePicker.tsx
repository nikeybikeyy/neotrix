import React from 'react';
import { THEMES, ThemeCode, DashboardTheme } from '@neotrix/shared';
import { Check } from 'lucide-react';

interface ThemePickerProps {
  currentTheme: ThemeCode;
  onSelect: (theme: ThemeCode) => void;
}

export function ThemePicker({ currentTheme, onSelect }: ThemePickerProps) {
  const themes = Object.values(THEMES) as DashboardTheme[];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '12px',
      padding: '16px',
    }}>
      {themes.map((theme) => {
        const isActive = theme.code === currentTheme;
        return (
          <button
            key={theme.code}
            onClick={() => onSelect(theme.code)}
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              padding: '14px',
              border: isActive
                ? `2px solid ${theme.colors.accent}`
                : '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              background: isActive
                ? `${theme.colors.accentMuted}`
                : 'rgba(255,255,255,0.02)',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 200ms ease',
            }}
          >
            {isActive && (
              <div style={{
                position: 'absolute',
                top: 8,
                right: 8,
                width: 20,
                height: 20,
                borderRadius: '50%',
                background: theme.colors.accent,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Check size={12} color="#000" />
              </div>
            )}
            <div style={{ display: 'flex', gap: '6px' }}>
              <div style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: theme.colors.accent,
              }} />
              <div style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: theme.colors.accentSecondary,
              }} />
            </div>
            <span style={{
              fontFamily: theme.fonts.display,
              fontSize: '13px',
              fontWeight: 600,
              color: '#F0EEFF',
            }}>
              {theme.name}
            </span>
            <span style={{
              fontSize: '11px',
              color: 'rgba(255,255,255,0.45)',
              lineHeight: 1.3,
            }}>
              {theme.tagline}
            </span>
          </button>
        );
      })}
    </div>
  );
}
