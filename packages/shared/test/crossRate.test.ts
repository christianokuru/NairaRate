import { describe, expect, it } from 'vitest';
import { estimateNgnPerUnit, ngnPerUnitFromBase, relativeChange } from '../src/crossRate';
import { CURRENCIES } from '../src/currencies';

describe('ngnPerUnitFromBase (CBN EUR base)', () => {
  it('matches real CBN sample: USD', () => {
    // 2026-12-18: EUR→NGN 1495.4994, EUR→USD 1.0709 ⇒ CBN USD ≈ 1396.49
    expect(ngnPerUnitFromBase(1495.4994, 1.0709)).toBeCloseTo(1396.488, 2);
  });
  it('EUR against itself is the NGN rate', () => {
    expect(ngnPerUnitFromBase(1495.4994, 1)).toBe(1495.4994);
  });
  it('rejects invalid input', () => {
    expect(ngnPerUnitFromBase(0, 1)).toBeNull();
    expect(ngnPerUnitFromBase(1500, 0)).toBeNull();
    expect(ngnPerUnitFromBase(Number.NaN, 1)).toBeNull();
  });
});

describe('estimateNgnPerUnit', () => {
  it('ngnPerX = parallelNgnPerUsd ÷ X per USD', () => {
    // 1 USD = 0.75 GBP; parallel 1500 NGN/USD ⇒ 2000 NGN/GBP
    expect(estimateNgnPerUnit(1500, 0.75)).toBeCloseTo(2000, 10);
  });
  it('USD maps to itself', () => {
    expect(estimateNgnPerUnit(1509.83, 1)).toBe(1509.83);
  });
  it('weak currencies give small NGN values', () => {
    // 1 USD = 125 BDT ⇒ ~12 NGN per BDT
    expect(estimateNgnPerUnit(1500, 125)).toBeCloseTo(12, 10);
  });
  it('rejects invalid input', () => {
    expect(estimateNgnPerUnit(1500, 0)).toBeNull();
    expect(estimateNgnPerUnit(-1, 1)).toBeNull();
    expect(estimateNgnPerUnit(1500, Infinity)).toBeNull();
  });
});

describe('relativeChange', () => {
  it('computes fraction', () => {
    expect(relativeChange(1000, 1150)).toBeCloseTo(0.15, 10);
    expect(relativeChange(1000, 850)).toBeCloseTo(0.15, 10);
  });
  it('invalid input is infinite change', () => {
    expect(relativeChange(0, 1000)).toBe(Infinity);
  });
});

describe('CURRENCIES', () => {
  it('has flags and names', () => {
    expect(CURRENCIES.get('NGN')).toEqual({ code: 'NGN', name: 'Nigerian Naira', flag: '🇳🇬' });
    expect(CURRENCIES.get('EUR')?.flag).toBe('🇪🇺');
  });
  it('excludes crypto', () => {
    expect(CURRENCIES.has('BTC')).toBe(false);
  });
});
