export const SOURCE_URLS = {
  cbn: 'https://api.frankfurter.dev/v2/providers/cbn/rates',
  mansa: 'https://mansaapi.com/api/v1/fx/rates?currency=NGN',
  cross: [
    'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
    'https://latest.currency-api.pages.dev/v1/currencies/usd.json',
  ],
} as const;

export const FETCH = { timeoutMs: 8_000, retries: 2, maxBytes: 1_000_000 } as const;

export const KV_KEYS = { rates: 'rates:v1', pending: 'rates:pending:v1' } as const;

export const SANITY = {
  /** Moves larger than this are quarantined. */
  maxChange: 0.15,
  /** Consecutive hourly runs that must agree before a big move is accepted. */
  confirmRuns: 3,
  /** Candidates within this band of each other count as the same move. */
  confirmTolerance: 0.05,
} as const;

export const HTTP = {
  cacheControl: 'public, max-age=300',
  kvCacheTtlSeconds: 60,
} as const;

export const HEALTH = { degradedAfterMin: 90, downAfterMin: 180 } as const;
