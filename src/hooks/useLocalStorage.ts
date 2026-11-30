import { useCallback, useState } from 'react';

/**
 * CONCEPT 18b - a custom hook that syncs state with localStorage.
 *
 * Notice what a custom hook is: NOT a new React feature. It is just a function
 * whose name starts with `use` and that calls other hooks. That naming rule is
 * how React knows it may contain state.
 *
 * The lazy initialiser (a function passed to useState) means we only touch
 * localStorage on the first render, not on every one.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((previous: T) => T)) => void] {
  const [stored, setStored] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? initialValue : (JSON.parse(raw) as T);
    } catch {
      // Corrupt JSON or storage disabled - fall back to the default.
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((previous: T) => T)) => {
      setStored((previous) => {
        const next =
          typeof value === 'function' ? (value as (p: T) => T)(previous) : value;
        try {
          window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // Storage full or blocked - keep the in-memory value anyway.
        }
        return next;
      });
    },
    [key],
  );

  return [stored, setValue];
}
