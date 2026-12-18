import { Platform, type TextStyle, type ViewStyle } from 'react-native';
import { colorsFor, type ColorScheme, type ColorTokens } from './tokens/semantic';
import { fontSize, fontWeight, lineHeight, motion, radius, space, touchTarget, zIndex } from './tokens/scale';

type TextVariant = 'display' | 'amount' | 'title' | 'heading' | 'body' | 'bodyStrong' | 'label' | 'caption' | 'overline';

/** System font until design.md defines a typeface. */
const fontFamily = Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' });
const tabular: TextStyle['fontVariant'] = ['tabular-nums'];

const typography: Record<TextVariant, TextStyle> = {
  display: { fontFamily, fontSize: fontSize['4xl'], lineHeight: lineHeight['4xl'], fontWeight: fontWeight.bold, fontVariant: tabular, letterSpacing: -0.5 },
  amount: { fontFamily, fontSize: fontSize['3xl'], lineHeight: lineHeight['3xl'], fontWeight: fontWeight.semibold, fontVariant: tabular, letterSpacing: -0.3 },
  title: { fontFamily, fontSize: fontSize['2xl'], lineHeight: lineHeight['2xl'], fontWeight: fontWeight.bold },
  heading: { fontFamily, fontSize: fontSize.lg, lineHeight: lineHeight.lg, fontWeight: fontWeight.semibold },
  body: { fontFamily, fontSize: fontSize.md, lineHeight: lineHeight.md, fontWeight: fontWeight.regular },
  bodyStrong: { fontFamily, fontSize: fontSize.md, lineHeight: lineHeight.md, fontWeight: fontWeight.semibold },
  label: { fontFamily, fontSize: fontSize.sm, lineHeight: lineHeight.sm, fontWeight: fontWeight.medium },
  caption: { fontFamily, fontSize: fontSize.xs, lineHeight: lineHeight.xs, fontWeight: fontWeight.regular },
  overline: { fontFamily, fontSize: fontSize.xs, lineHeight: lineHeight.xs, fontWeight: fontWeight.semibold, letterSpacing: 0.8, textTransform: 'uppercase' },
};

function elevation(scheme: ColorScheme): Record<'none' | 'sm' | 'md', ViewStyle> {
  // Dark mode relies on lighter surfaces, not shadows.
  const shadowOpacity = scheme === 'dark' ? 0 : 1;
  return {
    none: {},
    sm: { boxShadow: `0 1px 2px rgba(14, 17, 22, ${0.06 * shadowOpacity})` },
    md: { boxShadow: `0 4px 12px rgba(14, 17, 22, ${0.08 * shadowOpacity})` },
  };
}

export interface Theme {
  scheme: ColorScheme;
  colors: ColorTokens;
  space: typeof space;
  radius: typeof radius;
  type: typeof typography;
  elevation: ReturnType<typeof elevation>;
  motion: typeof motion;
  touchTarget: typeof touchTarget;
  zIndex: typeof zIndex;
}

const cache = new Map<ColorScheme, Theme>();

export function buildTheme(scheme: ColorScheme): Theme {
  const hit = cache.get(scheme);
  if (hit) return hit;
  const theme: Theme = {
    scheme,
    colors: colorsFor(scheme),
    space,
    radius,
    type: typography,
    elevation: elevation(scheme),
    motion,
    touchTarget,
    zIndex,
  };
  cache.set(scheme, theme);
  return theme;
}
