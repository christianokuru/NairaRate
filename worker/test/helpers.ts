import type { Env } from '../src/env';


/** Minimal in-memory KV supporting what RatesRepo uses. */
export class MemoryKV {
  store = new Map<string, { value: string; metadata: unknown }>();
  async get(key: string): Promise<string | null> {
    return this.store.get(key)?.value ?? null;
  }
  async getWithMetadata(key: string) {
    const e = this.store.get(key);
    return { value: e?.value ?? null, metadata: e?.metadata ?? null };
  }
  async put(key: string, value: string, opts?: { metadata?: unknown }) {
    this.store.set(key, { value, metadata: opts?.metadata ?? null });
  }
  async delete(key: string) {
    this.store.delete(key);
  }
}

export function makeEnv(overrides: Partial<{ limited: boolean }> = {}) {
  const kv = new MemoryKV();
  const env = {
    RATES_KV: kv as unknown as KVNamespace,
    RATE_LIMITER: { limit: async () => ({ success: !overrides.limited }) } as unknown as RateLimit,
    ALLOWED_ORIGINS: 'https://nairarate.app',
  } satisfies Env;
  return { env, kv };
}
