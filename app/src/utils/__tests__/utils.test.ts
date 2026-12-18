import { describe, expect, it } from 'vitest';
import type { CurrencyRate } from '@nairarate/shared';
import { groupAmountInput, sanitizeAmountInput } from '../amountInput';
import { buildConversion } from '../conversion';
import { searchCurrencies } from '../currencySearch';
import { formatMoney, formatRate, timeAgo } from '../format';

describe('formatMoney', () => {
  it('formats naira like ₦1,368.50', () => {
    expect(formatMoney(1368.5, 'NGN')).toBe('₦1,368.50');
  });
  it('formats other currencies', () => {
    expect(formatMoney(1234.5, 'USD')).toMatch(/^(US)?\$1,234\.50$/);
  });
});

describe('formatRate', () => {
  it('keeps precision for tiny rates', () => {
    expect(formatRate(0.034567)).toBe('₦0.03457');
    expect(formatRate(1509.8252)).toBe('₦1,509.83');
  });
});

describe('timeAgo', () => {
  const now = Date.parse('2026-12-18T12:00:00Z');
  it.each([
    ['2026-12-18T11:59:40Z', 'just now'],
    ['2026-12-18T11:59:00Z', '1 min ago'],
    ['2026-12-18T11:35:00Z', '25 mins ago'],
    ['2026-12-18T09:00:00Z', '3 hrs ago'],
    ['2026-12-16T12:00:00Z', '2 days ago'],
  ])('%s → %s', (iso, expected) => expect(timeAgo(iso, now)).toBe(expected));
});

describe('amount input', () => {
  it.each([
    ['1,234', '1234'], ['00012', '12'], ['1.2.3', '1.23'], ['.5', '0.5'], ['12.345', '12.34'], ['abc', ''], ['0', '0'],
  ])('sanitizes %s → %s', (input, out) => expect(sanitizeAmountInput(input)).toBe(out));
  it('groups thousands', () => {
    expect(groupAmountInput('1234567.5')).toBe('1,234,567.5');
    expect(groupAmountInput('12.')).toBe('12.');
  });
});

describe('buildConversion', () => {
  const usd: CurrencyRate = {
    code: 'USD', name: 'US Dollar', usdRate: 1, official: 1400, blackBuy: 1500, blackSell: 1510, estimate: false, stale: false,
  };
  const kes: CurrencyRate = { ...usd, code: 'KES', usdRate: 130, official: null, blackBuy: 11.5, blackSell: 11.6, estimate: true };

  it('official FX → NGN', () => {
    const v = buildConversion(usd, 'USD', 100, 'FX_TO_NGN', 'official');
    expect(v).toMatchObject({ fromCode: 'USD', toCode: 'NGN', result: 140000, rateUsed: 1400 });
  });
  it('black FX → NGN uses dealer buy rate', () => {
    const v = buildConversion(usd, 'USD', 100, 'FX_TO_NGN', 'black');
    expect(v).toMatchObject({ result: 150000, side: 'buy', buy: 1500, sell: 1510 });
  });
  it('black NGN → FX uses dealer sell rate', () => {
    const v = buildConversion(usd, 'USD', 151000, 'NGN_TO_FX', 'black');
    expect(v).toMatchObject({ fromCode: 'NGN', toCode: 'USD', result: 100, side: 'sell' });
  });
  it('no CBN rate → unavailable, not faked', () => {
    expect(buildConversion(kes, 'KES', 100, 'FX_TO_NGN', 'official').unavailable).toBe('no-official');
  });
  it('carries estimate + stale flags', () => {
    const v = buildConversion({ ...kes, stale: true }, 'KES', 100, 'FX_TO_NGN', 'black');
    expect(v).toMatchObject({ estimate: true, stale: true });
    expect(v.result).toBeCloseTo(1150, 8);
  });
  it('empty amount → null result but rates shown', () => {
    expect(buildConversion(usd, 'USD', null, 'FX_TO_NGN', 'black')).toMatchObject({ result: null, buy: 1500 });
  });
  it('no data → no-rates', () => {
    expect(buildConversion(undefined, 'USD', 1, 'FX_TO_NGN', 'black').unavailable).toBe('no-rates');
  });
});

describe('searchCurrencies', () => {
  const items = [
    { code: 'USD', name: 'US Dollar', flag: '' },
    { code: 'AUD', name: 'Australian Dollar', flag: '' },
    { code: 'GBP', name: 'British Pound', flag: '' },
  ];
  it('ranks exact code first', () => {
    expect(searchCurrencies(items, 'usd').map((i) => i.code)).toEqual(['USD']);
    expect(searchCurrencies(items, 'dollar').map((i) => i.code)).toEqual(['USD', 'AUD']);
  });
  it('empty query returns all', () => expect(searchCurrencies(items, ' ')).toHaveLength(3));
});
