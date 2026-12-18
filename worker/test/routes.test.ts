import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { buildRates } from '../src/services/ratesBuilder';
import { RatesRepo } from '../src/storage/ratesRepo';
import { makeEnv } from './helpers';

const blob = buildRates({
  now: new Date(),
  cbn: { ok: true, data: { asOf: '2026-12-18', ngnPerUnit: { USD: 1400 } } },
  parallel: { ok: true, data: { asOf: 'x', buy: 1500, sell: 1510 } },
  cross: { ok: true, data: { asOf: 'x', usdRates: { USD: 1, GBP: 0.75 } } },
  previous: null,
  pending: {},
}).blob;

describe('HTTP', () => {
  let ctx: ReturnType<typeof makeEnv>;
  beforeEach(async () => {
    ctx = makeEnv();
  });

  it('GET /rates → 503 when empty', async () => {
    const res = await app.request('/rates', {}, ctx.env);
    expect(res.status).toBe(503);
  });

  it('GET /rates → 200 with ETag + Cache-Control, then 304', async () => {
    await new RatesRepo(ctx.env.RATES_KV).put(blob);
    const res = await app.request('/rates', {}, ctx.env);
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('public, max-age=300');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    const etag = res.headers.get('etag')!;
    expect(etag).toMatch(/^"[0-9a-f]{32}"$/);
    expect(((await res.json()) as typeof blob).currencies.USD!.blackSell).toBe(1510);

    const again = await app.request('/rates', { headers: { 'If-None-Match': `W/${etag}` } }, ctx.env);
    expect(again.status).toBe(304);
    expect(await again.text()).toBe('');
  });

  it('rate limits with 429', async () => {
    const limited = makeEnv({ limited: true });
    const res = await app.request('/rates', {}, limited.env);
    expect(res.status).toBe(429);
    expect(res.headers.get('retry-after')).toBe('60');
  });

  it('CORS allows listed origin only', async () => {
    await new RatesRepo(ctx.env.RATES_KV).put(blob);
    const good = await app.request('/rates', { headers: { Origin: 'https://nairarate.app' } }, ctx.env);
    expect(good.headers.get('access-control-allow-origin')).toBe('https://nairarate.app');
    const bad = await app.request('/rates', { headers: { Origin: 'https://evil.test' } }, ctx.env);
    expect(bad.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('GET /health reports ok / down', async () => {
    expect((await app.request('/health', {}, ctx.env)).status).toBe(503);
    await new RatesRepo(ctx.env.RATES_KV).put(blob);
    const res = await app.request('/health', {}, ctx.env);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ status: 'ok', ageMinutes: 0 });
  });

  it('unknown route → 404 JSON', async () => {
    const res = await app.request('/admin', {}, ctx.env);
    expect(res.status).toBe(404);
  });
});
