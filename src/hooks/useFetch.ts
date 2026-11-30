import { useCallback, useEffect, useState } from 'react';

export interface UseFetchResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

/** What the last completed request produced, and for which request. */
interface Settled<T> {
  /** The url + reload token this result belongs to. */
  key: string;
  data: T | null;
  error: string | null;
}

/**
 * CONCEPT 18d - a small data-fetching hook.
 *
 * It handles the four things every fetch needs and that people forget:
 *
 *   1. a loading flag,
 *   2. an error message,
 *   3. cancelling the request when the component unmounts (or when the url
 *      changes) - via AbortController in the cleanup function,
 *   4. a way to ask for the data again.
 *
 * A detail worth copying: `loading` is DERIVED, not stored. We remember which
 * request the current result belongs to, and compare. That avoids the usual
 * `setLoading(true)` at the top of the effect, which React's own lint rules now
 * warn about (it schedules an extra render for something we can just compute).
 *
 * In a real app you would reach for TanStack Query instead - see the API Calls
 * page. Writing this once is the fastest way to understand what that library is
 * doing for you.
 */
export function useFetch<T>(url: string): UseFetchResult<T> {
  const [reloadToken, setReloadToken] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  // Identifies this particular request: the url, plus a counter that refetch()
  // bumps to force a new one.
  const requestKey = `${url}#${reloadToken}`;

  useEffect(() => {
    const controller = new AbortController();

    fetch(url, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Request failed with HTTP ${response.status}`);
        }
        return (await response.json()) as T;
      })
      .then((json) => {
        setSettled({ key: requestKey, data: json, error: null });
      })
      .catch((cause: unknown) => {
        // An aborted request is not an error - it is us cleaning up.
        if (cause instanceof DOMException && cause.name === 'AbortError') {
          return;
        }
        setSettled({
          key: requestKey,
          data: null,
          error: cause instanceof Error ? cause.message : 'Something went wrong',
        });
      });

    return () => controller.abort();
  }, [url, requestKey]);

  // Derived, not stored: we are loading until a result for THIS key arrives.
  const loading = settled?.key !== requestKey;

  const refetch = useCallback(() => setReloadToken((token) => token + 1), []);

  return {
    data: loading ? null : (settled?.data ?? null),
    error: loading ? null : (settled?.error ?? null),
    loading,
    refetch,
  };
}
