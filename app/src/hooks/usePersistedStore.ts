import { useSyncExternalStore } from 'react';
import type { PersistedStore } from '../services/persistedStore';

export function usePersistedStore<T>(store: PersistedStore<T>): [T, PersistedStore<T>['set']] {
  const value = useSyncExternalStore(store.subscribe, store.get, store.get);
  return [value, store.set];
}
