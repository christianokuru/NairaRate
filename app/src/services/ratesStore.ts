import { RatesBlobSchema, type RatesBlob } from '@nairarate/shared';
import { config } from '../config';
import { fetchRates, RatesError, type RatesErrorCode } from './ratesApi';
import { storage, StorageKeys } from './storage';

export interface RatesState {
  blob: RatesBlob | null;
  etag: string | null;
  refreshing: boolean;
  error: RatesErrorCode | null;
  lastCheckedAt: number | null;
}

const listeners = new Set<() => void>();
let state: RatesState = { ...loadCache(), refreshing: false, error: null, lastCheckedAt: null };
let inflight: Promise<void> | null = null;

/** Offline first: the last good blob is read synchronously from MMKV at startup. */
function loadCache(): Pick<RatesState, 'blob' | 'etag'> {
  const raw = storage.getString(StorageKeys.rates);
  if (!raw) return { blob: null, etag: null };
  try {
    const { blob, etag } = JSON.parse(raw) as { blob: unknown; etag: string | null };
    const parsed = RatesBlobSchema.safeParse(blob);
    return parsed.success ? { blob: parsed.data, etag } : { blob: null, etag: null };
  } catch {
    return { blob: null, etag: null };
  }
}

function setState(patch: Partial<RatesState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export const ratesStore = {
  get: (): RatesState => state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  /** Revalidate against the API. De-duplicated; throttled unless `force`. */
  refresh(force = false): Promise<void> {
    if (inflight) return inflight;
    const fresh = state.lastCheckedAt !== null && Date.now() - state.lastCheckedAt < config.minRefreshIntervalMs;
    if (!force && fresh) return Promise.resolve();

    setState({ refreshing: true });
    inflight = (async () => {
      try {
        const result = await fetchRates(state.blob ? state.etag : null);
        if (result.status === 'ok') {
          storage.set(StorageKeys.rates, JSON.stringify({ blob: result.blob, etag: result.etag }));
          setState({ blob: result.blob, etag: result.etag });
        }
        setState({ error: null, lastCheckedAt: Date.now() });
      } catch (err) {
        setState({ error: err instanceof RatesError ? err.code : 'offline' });
      } finally {
        inflight = null;
        setState({ refreshing: false });
      }
    })();
    return inflight;
  },
};
