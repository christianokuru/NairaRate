export interface Env {
  RATES_KV: KVNamespace;
  RATE_LIMITER: RateLimit;
  /** Secret: `wrangler secret put MANSA_API_KEY`. Never log it. */
  MANSA_API_KEY?: string;
  /** Comma-separated web origins allowed by CORS (native apps send no Origin). */
  ALLOWED_ORIGINS: string;
}

export type AppEnv = { Bindings: Env };
