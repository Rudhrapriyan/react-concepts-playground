import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

/**
 * CONCEPT 12b - the Context that the Context API page demonstrates, and that
 * the Protected Routes page depends on.
 *
 * Context is React's built-in answer to prop-drilling: a value is provided once,
 * high in the tree, and ANY descendant can read it with a hook - no matter how
 * deep it sits.
 *
 * Two rules that matter in interviews:
 *   1. Always export a custom hook (useAuth) rather than the raw context. It
 *      gives you a single place to validate that a provider exists, and it lets
 *      you change the internals later without touching call sites.
 *   2. Memoise the context value. Otherwise every render of the provider hands
 *      consumers a brand-new object, and they all re-render.
 */

interface AuthContextValue {
  /** The signed-in user's name, or null. */
  user: string | null;
  isAuthenticated: boolean;
  login: (name: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(null);

  // useCallback keeps the function identity stable across renders.
  const login = useCallback((name: string) => setUser(name), []);
  const logout = useCallback(() => setUser(null), []);

  // useMemo keeps the context VALUE stable unless something actually changed.
  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: user !== null, login, logout }),
    [user, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Read the auth context. Throws if used outside the provider - fail loudly. */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('useAuth() must be used inside <AuthProvider>');
  }
  return context;
}
