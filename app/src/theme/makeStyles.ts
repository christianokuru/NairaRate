import { useMemo } from 'react';
import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';
import type { Theme } from './theme';
import { useTheme } from './ThemeProvider';

type NamedStyles<T> = { [K in keyof T]: ViewStyle | TextStyle | ImageStyle };

/**
 * Theme-aware StyleSheet factory. Styles are only recomputed when the theme changes.
 *   const useStyles = makeStyles((t) => ({ card: { backgroundColor: t.colors.surface } }));
 */
export function makeStyles<T extends NamedStyles<T>>(factory: (theme: Theme) => T & NamedStyles<T>) {
  return function useStyles(): T {
    const theme = useTheme();
    return useMemo(() => StyleSheet.create(factory(theme)), [theme]);
  };
}
