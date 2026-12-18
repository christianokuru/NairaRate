import { createMMKV } from 'react-native-mmkv';

/** Single MMKV instance for the app (offline cache + preferences). */
export const storage = createMMKV({ id: 'nairarate' });

export const StorageKeys = {
  themePreference: 'pref.theme',
  favourites: 'pref.favourites.v1',
  converter: 'pref.converter.v1',
  rates: 'cache.rates.v1',
} as const;
