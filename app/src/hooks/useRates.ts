import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { ratesStore } from '../services/ratesStore';

/**
 * Cached rates, available on the first render (MMKV), revalidated in the
 * background on mount and whenever the app returns to the foreground.
 */
export function useRates() {
  const state = useSyncExternalStore(ratesStore.subscribe, ratesStore.get, ratesStore.get);

  useEffect(() => {
    void ratesStore.refresh();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void ratesStore.refresh();
    });
    return () => sub.remove();
  }, []);

  const refresh = useCallback(() => ratesStore.refresh(true), []);
  return { ...state, refresh };
}
