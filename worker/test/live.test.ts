import { describe, expect, it } from 'vitest';
import { refreshRates } from '../src/services/refreshRates';
import { RatesRepo } from '../src/storage/ratesRepo';
import { makeEnv } from './helpers';

/** Hits the real APIs. Run with `npm run test:live` (needs MANSA_API_KEY). */
describe.runIf(process.env.LIVE === '1')('live refresh', () => {
  it('fetches, merges and stores real rates', async () => {
    const { env } = makeEnv();
    const runEnv = { ...env, MANSA_API_KEY: process.env.MANSA_API_KEY };
    await refreshRates(runEnv);
    const blob = await new RatesRepo(env.RATES_KV).get();
    expect(blob).not.toBeNull();
    const { USD, GBP, KES } = blob!.currencies;
    console.log(JSON.stringify({ sources: blob!.sources, USD, GBP, KES, count: Object.keys(blob!.currencies).length }, null, 1));
    expect(USD!.official).toBeGreaterThan(500);
    expect(Object.values(blob!.sources).every((s) => s.ok)).toBe(true);
  }, 60_000);
});
