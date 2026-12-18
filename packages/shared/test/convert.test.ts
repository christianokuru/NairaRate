import { describe, expect, it } from 'vitest';
import { blackSideFor, convert, parseAmount } from '../src/convert';

describe('convert', () => {
  it('FX → NGN multiplies', () => {
    expect(convert(100, 1396.49, 'FX_TO_NGN')).toBeCloseTo(139649, 6);
  });
  it('NGN → FX divides', () => {
    expect(convert(1396.49, 1396.49, 'NGN_TO_FX')).toBeCloseTo(1, 10);
  });
  it('round-trips', () => {
    const ngn = convert(250, 1509.83, 'FX_TO_NGN')!;
    expect(convert(ngn, 1509.83, 'NGN_TO_FX')).toBeCloseTo(250, 10);
  });
  it('zero amount is zero', () => {
    expect(convert(0, 1500, 'NGN_TO_FX')).toBe(0);
  });
  it.each([
    [-1, 1500], [Number.NaN, 1500], [Infinity, 1500], [10, null], [10, 0], [10, -5], [10, Number.NaN],
  ])('rejects amount=%s rate=%s', (amount, rate) => {
    expect(convert(amount, rate, 'FX_TO_NGN')).toBeNull();
  });
});

describe('blackSideFor', () => {
  it('selling FX uses dealer buy rate', () => expect(blackSideFor('FX_TO_NGN')).toBe('blackBuy'));
  it('buying FX uses dealer sell rate', () => expect(blackSideFor('NGN_TO_FX')).toBe('blackSell'));
});

describe('parseAmount', () => {
  it.each([
    ['1,250.50', 1250.5], ['₦ 1 000', 1000], ['0.5', 0.5], ['.5', 0.5], ['12.', 12],
  ])('parses %s', (input, expected) => expect(parseAmount(input)).toBe(expected));
  it.each(['', '.', 'abc', '1.2.3', '-5', '1e5'])('rejects %s', (input) => {
    expect(parseAmount(input)).toBeNull();
  });
});
