import { useCallback } from 'react';
import { favouritesStore } from '../services/preferences';
import { usePersistedStore } from './usePersistedStore';

export function useFavourites() {
  const [favourites, setFavourites] = usePersistedStore(favouritesStore);
  const toggle = useCallback(
    (code: string) => setFavourites((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code])),
    [setFavourites],
  );
  return { favourites, toggle, isFavourite: (code: string) => favourites.includes(code) };
}
