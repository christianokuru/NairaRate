import { CURRENCIES, type RatesBlob } from '@nairarate/shared';
import { useMemo } from 'react';
import { searchCurrencies, type PickerItem } from '../utils/currencySearch';

export interface CurrencySection {
  title: string;
  data: PickerItem[];
}

/** Picker data: currencies we actually have rates for, favourites first, filtered by search. */
export function useCurrencyList(blob: RatesBlob | null, favourites: readonly string[], query: string): CurrencySection[] {
  const items = useMemo<PickerItem[]>(() => {
    const codes = blob ? Object.keys(blob.currencies) : [...CURRENCIES.keys()].filter((c) => c !== 'NGN');
    return codes.flatMap((code) => {
      const meta = CURRENCIES.get(code);
      return meta ? [{ code, name: meta.name, flag: meta.flag }] : [];
    });
  }, [blob]);

  return useMemo(() => {
    const matches = searchCurrencies(items, query);
    const favSet = new Set(favourites);
    const favs = favourites.flatMap((code) => matches.find((m) => m.code === code) ?? []);
    const rest = matches.filter((m) => !favSet.has(m.code));
    return [
      ...(favs.length ? [{ title: 'Favourites', data: favs }] : []),
      ...(rest.length ? [{ title: query.trim() ? 'Results' : 'All currencies', data: rest }] : []),
    ];
  }, [items, favourites, query]);
}
