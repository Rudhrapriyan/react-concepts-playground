import { useEffect, useState } from 'react';

/**
 * CONCEPT 18c - debouncing a value.
 *
 * The classic use: a search box. You do not want to fire a request on every
 * keystroke, so you wait until the user pauses.
 *
 * The cleanup function returned from useEffect is the whole trick: every time
 * `value` changes, React cancels the previous timer before starting a new one.
 * Without that cleanup you would have a pile of timers all firing.
 */
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer); // cancel the previous attempt
  }, [value, delayMs]);

  return debounced;
}
