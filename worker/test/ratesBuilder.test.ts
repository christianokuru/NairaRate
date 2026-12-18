import { describe, expect, it } from 'vitest';
import type { RatesBlob } from '@nairarate/shared';
import { buildRates, type BuildInput } from '../src/services/ratesBuilder';
import type { CbnData, CrossData, ParallelData } from '../src/sources/types';

const now = new Date('2026-12-18T12:00:00Z');
const cbn: CbnData = { asOf: '2026-12-18', ngnPerUnit: { USD: 1400, EUR: 1500, GBP: 1800 } };
const parallel: ParallelData = { asOf: '2026-12-18T11:00:00Z', buy: 1500, sell: 1510 };
const cross: CrossData = { asOf: '2026-12-17', usdRates: { USD: 1, EUR: 0.93, GBP: 0.75, KES: 129, NGN: 1400 } };

const ok = <T>(data: T) => ({ ok: true as const, data });
const fail = (errorCode = 'HTTP_500') => ({ ok: false as const, errorCode });

function run(over: Partial<BuildInput> = {}) {
  return buildRates({ now, cbn: ok(cbn), parallel: ok(parallel), cross: ok(cross), previous: null, pending: {}, ...over });
}

describe('buildRates', () => {
  it('builds USD with real parallel buy/sell, not estimate', () => {
    const { blob } = run();
    expect(blob.currencies.USD).toMatchObject({ official: 1400, blackBuy: 1500, blackSell: 1510, estimate: false, stale: false });
    expect(blob.currencies.NGN).toBeUndefined();
  });

  it('estimates other currencies via cross rates', () => {
    const { blob } = run();
    expect(blob.currencies.GBP!.blackBuy).toBeCloseTo(1500 / 0.75, 8);
    expect(blob.currencies.GBP!.blackSell).toBeCloseTo(1510 / 0.75, 8);
    expect(blob.currencies.GBP!.estimate).toBe(true);
  });

  it('returns null official for currencies CBN does not publish', () => {
    const { blob } = run();
    expect(blob.currencies.KES!.official).toBeNull();
    expect(blob.currencies.KES!.stale).toBe(false);
  });

  it('keeps last good values and marks stale when a source fails', () => {
    const first = run().blob;
    const { blob } = run({ previous: first, parallel: fail(), cbn: fail() });
    expect(blob.sources.parallel).toMatchObject({ ok: false, stale: true, errorCode: 'HTTP_500' });
    expect(blob.sources.parallel.lastSuccessAt).toBe(now.toISOString());
    expect(blob.currencies.USD).toMatchObject({ official: 1400, blackBuy: 1500, stale: true });
    expect(blob.currencies.GBP!.stale).toBe(true);
  });

  it('falls back to CBN-derived usdRate if cross fails on first run', () => {
    const { blob } = run({ cross: fail() });
    expect(blob.currencies.GBP!.usdRate).toBeCloseTo(1400 / 1800, 8);
    expect(blob.currencies.KES).toBeUndefined(); // no way to express it
  });

  it('with no data at all, produces no currencies', () => {
    const { blob } = run({ cbn: fail(), parallel: fail(), cross: fail() });
    expect(Object.keys(blob.currencies)).toHaveLength(0);
    expect(blob.sources.cbn.stale).toBe(false); // never succeeded
  });

  describe('sanity gate (>15%)', () => {
    const jump: ParallelData = { ...parallel, buy: 2000, sell: 2010 };

    it('quarantines a big move and keeps the old value', () => {
      const prev = run().blob;
      const r = run({ previous: prev, parallel: ok(jump) });
      expect(r.blob.currencies.USD).toMatchObject({ blackBuy: 1500, blackSell: 1510, stale: true });
      expect(r.warnings.map((w) => w.key)).toEqual(['USD.blackBuy', 'USD.blackSell']);
      expect(r.pending['USD.blackBuy']).toMatchObject({ value: 2000, count: 1 });
    });

    it('accepts after 3 consecutive confirming runs (real devaluation)', () => {
      let prev: RatesBlob = run().blob;
      let pending = {};
      for (let i = 1; i <= 3; i++) {
        const r = run({ previous: prev, pending, parallel: ok({ ...jump, buy: 2000 + i, sell: 2010 + i }) });
        prev = r.blob;
        pending = r.pending;
        if (i < 3) expect(r.blob.currencies.USD!.blackBuy).toBe(1500);
      }
      expect(prev.currencies.USD).toMatchObject({ blackBuy: 2003, blackSell: 2013, stale: false });
      expect(prev.currencies.GBP!.blackBuy).toBeCloseTo(2003 / 0.75, 8);
      expect(pending).toEqual({});
    });

    it('a one-off spike that reverts never gets accepted', () => {
      const prev = run().blob;
      const spike = run({ previous: prev, parallel: ok(jump) });
      const back = run({ previous: spike.blob, pending: spike.pending, parallel: ok({ ...parallel, buy: 1505 }) });
      expect(back.blob.currencies.USD!.blackBuy).toBe(1505);
      expect(back.pending['USD.blackBuy']).toBeUndefined();
    });

    it('accepts moves within 15%', () => {
      const prev = run().blob;
      const r = run({ previous: prev, parallel: ok({ ...parallel, buy: 1700, sell: 1710 }) });
      expect(r.blob.currencies.USD!.blackBuy).toBe(1700);
      expect(r.warnings).toHaveLength(0);
    });

    it('gates official rates too', () => {
      const prev = run().blob;
      const r = run({ previous: prev, cbn: ok({ ...cbn, ngnPerUnit: { ...cbn.ngnPerUnit, USD: 2500 } }) });
      expect(r.blob.currencies.USD!.official).toBe(1400);
      expect(r.blob.currencies.USD!.stale).toBe(true);
    });
  });
});
