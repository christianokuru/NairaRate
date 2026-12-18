import { storage } from './storage';

export interface PersistedStore<T> {
  get: () => T;
  set: (next: T | ((prev: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
}

/**
 * Tiny observable store persisted to MMKV (synchronous, so the first render
 * already has the saved value). `validate` guards against corrupt or old data.
 */
export function createPersistedStore<T>(key: string, fallback: T, validate: (v: unknown) => v is T): PersistedStore<T> {
  const listeners = new Set<() => void>();
  let value = read();

  function read(): T {
    const raw = storage.getString(key);
    if (raw === undefined) return fallback;
    try {
      const parsed: unknown = JSON.parse(raw);
      return validate(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  return {
    get: () => value,
    set(next) {
      const resolved = typeof next === 'function' ? (next as (prev: T) => T)(value) : next;
      if (Object.is(resolved, value)) return;
      value = resolved;
      storage.set(key, JSON.stringify(resolved));
      listeners.forEach((l) => l());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
