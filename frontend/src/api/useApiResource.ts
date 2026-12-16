import { useCallback, useEffect, useState } from 'react';

export interface ApiResource<T> {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
  reload: () => void;
}

interface Settled<T> {
  /** Which request produced this result, so a stale one is ignored. */
  load: () => Promise<T>;
  reloadToken: number;
  data: T | null;
  error: Error | null;
}

function toError(caught: unknown): Error {
  return caught instanceof Error ? caught : new Error(String(caught));
}

/**
 * Runs a stubbed API call and tracks loading/error state, so screens can
 * exercise the real loading and empty states before any backend exists.
 *
 * `load` must be stable — wrap it in `useCallback` at the call site, or pass a
 * module-level function.
 *
 * `isLoading` is derived rather than stored: a result carries the request that
 * produced it, and anything that does not match the current request counts as
 * still loading. That keeps the effect free of synchronous setState (which
 * would cascade renders) and makes a stale response impossible to display.
 */
export function useApiResource<T>(load: () => Promise<T>): ApiResource<T> {
  const [reloadToken, setReloadToken] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    let cancelled = false;

    load()
      .then((data) => {
        if (!cancelled) setSettled({ load, reloadToken, data, error: null });
      })
      .catch((caught: unknown) => {
        if (!cancelled) setSettled({ load, reloadToken, data: null, error: toError(caught) });
      });

    return () => {
      cancelled = true;
    };
  }, [load, reloadToken]);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);
  const isCurrent = settled !== null && settled.load === load && settled.reloadToken === reloadToken;

  return {
    data: isCurrent ? settled.data : null,
    error: isCurrent ? settled.error : null,
    isLoading: !isCurrent,
    reload,
  };
}
