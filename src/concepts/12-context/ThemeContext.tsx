import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

/**
 * CONCEPT 12c - a second Context, this one for the UI theme.
 *
 * Compare it with AuthContext: the shape is identical every time.
 *   1. createContext with a sensible default (null here, so a missing provider
 *      is detectable).
 *   2. A provider component that owns the state and memoises the value.
 *   3. A custom hook that reads the context and throws if it is missing.
 */

export type Theme = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolved: 'light' | 'dark';
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light');

  const setTheme = useCallback((next: Theme) => setThemeState(next), []);
  const toggle = useCallback(
    () => setThemeState((current) => (current === 'dark' ? 'light' : 'dark')),
    [],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      setTheme,
      toggle,
      // "system" is resolved once here, so consumers get a simple answer.
      resolved: theme === 'system' ? 'light' : theme,
    }),
    [theme, setTheme, toggle],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error('useTheme() must be used inside <ThemeProvider>');
  }
  return context;
}
