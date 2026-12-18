import { describe, expect, it, vi } from 'vitest';
import cbnFixture from './fixtures/cbn.json';
import crossFixture from './fixtures/cross.json';
import mansaFixture from './fixtures/mansa.json';
import { parseCbn } from '../src/sources/cbn';
import { parseCross } from '../src/sources/crossRates';
import { fetchMansa, parseMansa } from '../src/sources/mansa';
import { fetchJson } from '../src/lib/fetchJson';

const clone = <T>(v: T): T => structuredClone(v);

describe('parseCbn (real response)', () => {
  const data = parseCbn(cbnFixture);
  it('converts EUR base to NGN per unit', () => {
    expect(data.ngnPerUnit.USD).toBeCloseTo(1495.4994 / 1.0709, 6);
    expect(data.ngnPerUnit.EUR).toBeCloseTo(1495.4994, 6);
  });
  it('covers 12 currencies (13 minus NGN)', () => {
    expect(Object.keys(data.ngnPerUnit)).toHaveLength(12);
    expect(data.ngnPerUnit.NGN).toBeUndefined();
  });
  it('rejects missing NGN / mixed base / bad rate', () => {
    const noNgn = clone(cbnFixture).filter((r) => r.quote !== 'NGN');
    expect(() => parseCbn(noNgn)).toThrow('CBN_NO_NGN');
    const mixed = clone(cbnFixture);
    mixed[1]!.base = 'USD';
    expect(() => parseCbn(mixed)).toThrow('CBN_MIXED_BASE');
    const bad = clone(cbnFixture);
    bad[0]!.rate = -1;
    expect(() => parseCbn(bad)).toThrow();
  });
});

describe('parseMansa (real response)', () => {
  it('extracts buy/sell', () => {
    const d = parseMansa(mansaFixture);
    expect(d.buy).toBeLessThan(d.sell);
    expect(d.buy).toBeGreaterThan(1000);
  });
  it('rejects low confidence and crossed books', () => {
    const low = clone(mansaFixture);
    low.data.consensus.confidence = 'low';
    expect(() => parseMansa(low)).toThrow('MANSA_LOW_CONFIDENCE');
    const crossed = clone(mansaFixture);
    crossed.data.consensus.parallel_buy = 2000;
    expect(() => parseMansa(crossed)).toThrow('MANSA_CROSSED');
  });
  it('rejects error envelope', () => {
    expect(() => parseMansa({ success: false, error: { code: 'X' } })).toThrow();
  });
  it('fails fast without a key and never fetches', async () => {
    await expect(fetchMansa(undefined)).rejects.toThrow('MISSING_KEY');
  });
});

describe('parseCross (real response)', () => {
  const d = parseCross(crossFixture);
  it('keeps fiat only, uppercased', () => {
    expect(d.usdRates.USD).toBe(1);
    expect(d.usdRates.GBP).toBeGreaterThan(0);
    expect(d.usdRates.BTC).toBeUndefined();
    expect(d.usdRates['1INCH']).toBeUndefined();
  });
  it('rejects a thin payload', () => {
    expect(() => parseCross({ date: '2026-12-17', usd: { usd: 1, ngn: 1500 } })).toThrow('CROSS_TOO_FEW');
  });
});

describe('fetchJson', () => {
  const sleep = async () => {};
  it('retries 5xx then succeeds', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(new Response('x', { status: 503 }))
      .mockResolvedValueOnce(new Response('{"a":1}', { status: 200 }));
    await expect(fetchJson('https://x.test', { fetchImpl, sleep })).resolves.toEqual({ a: 1 });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });
  it('does not retry 4xx', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response('no', { status: 401 }));
    await expect(fetchJson('https://x.test', { fetchImpl, sleep })).rejects.toThrow('HTTP_401');
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
  it('times out', async () => {
    const fetchImpl = vi.fn(
      (_u: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('abort')))),
    );
    await expect(fetchJson('https://x.test', { fetchImpl, sleep, timeoutMs: 10, retries: 0 })).rejects.toThrow('TIMEOUT');
  });
  it('caps response size', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response('x'.repeat(50)));
    await expect(fetchJson('https://x.test', { fetchImpl, sleep, maxBytes: 10 })).rejects.toThrow('TOO_LARGE');
  });
});
