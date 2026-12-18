/** Public config only. Never put secrets in EXPO_PUBLIC_* vars: they ship in the bundle. */
export const config = {
  apiUrl: (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8787').replace(/\/$/, ''),
  requestTimeoutMs: 10_000,
  /** Skip background refresh if we checked more recently than this (matches Worker cache). */
  minRefreshIntervalMs: 5 * 60_000,
  maxAmount: 1_000_000_000_000,
} as const;
