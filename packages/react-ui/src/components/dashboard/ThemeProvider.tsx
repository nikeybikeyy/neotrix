import React, { createContext, useContext, useMemo } from 'react';
import { ThemeCode, getTheme, getThemeCSSVars, DashboardTheme } from '@neotrix/shared';

interface ThemeContextValue {
  theme: DashboardTheme;
  themeCode: ThemeCode;
  cssVars: Record<string, string>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useThemeContext() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useThemeContext must be used inside ThemeProvider');
  return ctx;
}

export function ThemeProvider({
  themeCode,
  children,
}: {
  themeCode: ThemeCode;
  children: React.ReactNode;
}) {
  const value = useMemo(() => ({
    theme: getTheme(themeCode),
    themeCode,
    cssVars: getThemeCSSVars(themeCode),
  }), [themeCode]);

  return (
    <ThemeContext.Provider value={value}>
      <div style={value.cssVars as React.CSSProperties}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
