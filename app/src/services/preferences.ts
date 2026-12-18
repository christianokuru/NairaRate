import { DEFAULT_FAVOURITES, isSupportedCurrency, type Direction } from '@nairarate/shared';
import { createPersistedStore } from './persistedStore';
import { StorageKeys } from './storage';

export type ConverterMode = 'official' | 'black';

export interface ConverterPrefs {
  currency: string;
  direction: Direction;
  mode: ConverterMode;
}

const isPrefs = (v: unknown): v is ConverterPrefs => {
  const p = v as Partial<ConverterPrefs> | null;
  return (
    !!p &&
    typeof p.currency === 'string' &&
    isSupportedCurrency(p.currency) &&
    (p.direction === 'NGN_TO_FX' || p.direction === 'FX_TO_NGN') &&
    (p.mode === 'official' || p.mode === 'black')
  );
};

const isCodeList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length <= 50 && v.every((c) => typeof c === 'string' && isSupportedCurrency(c));

export const converterPrefs = createPersistedStore<ConverterPrefs>(
  StorageKeys.converter,
  { currency: 'USD', direction: 'FX_TO_NGN', mode: 'black' },
  isPrefs,
);

export const favouritesStore = createPersistedStore<string[]>(StorageKeys.favourites, [...DEFAULT_FAVOURITES], isCodeList);
