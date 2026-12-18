import { palette as p } from './primitives';

export type ColorScheme = 'light' | 'dark';

/** Role-based colors. Every pair used for text is AA-checked in __tests__/contrast.test.ts. */
export interface ColorTokens {
  background: string;
  surface: string;
  surfaceRaised: string;
  surfaceSunken: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  accent: string;
  onAccent: string;
  accentText: string;
  accentSoft: string;
  focus: string;
  /** "Estimate" badge (derived black-market rates). */
  infoBg: string;
  infoText: string;
  /** "Stale" badge (source failed, showing last good value). */
  warningBg: string;
  warningText: string;
  dangerBg: string;
  dangerText: string;
  overlay: string;
}

export const lightColors: ColorTokens = {
  background: p.neutral[25],
  surface: p.neutral[0],
  surfaceRaised: p.neutral[0],
  surfaceSunken: p.neutral[50],
  border: p.neutral[100],
  borderStrong: p.neutral[200],
  text: p.neutral.text,
  textSecondary: p.neutral[600],
  textMuted: p.neutral[500],
  textInverse: p.white,
  accent: p.green[600],
  onAccent: p.white,
  accentText: p.green[600],
  accentSoft: p.green[50],
  focus: p.blue[700],
  infoBg: p.blue[50],
  infoText: p.blue[700],
  warningBg: p.amber[50],
  warningText: p.amber[800],
  dangerBg: p.red[50],
  dangerText: p.red[700],
  overlay: 'rgba(6, 7, 10, 0.45)',
};

export const darkColors: ColorTokens = {
  background: p.neutral[900],
  surface: p.neutral[850],
  surfaceRaised: p.neutral[800],
  surfaceSunken: p.neutral[950],
  border: p.neutral[700],
  borderStrong: '#3A404B',
  text: p.neutral.textDark,
  textSecondary: p.neutral.secondaryDark,
  textMuted: p.neutral.mutedDark,
  textInverse: p.neutral.text,
  accent: p.green[500],
  onAccent: p.green[950],
  accentText: p.green[300],
  accentSoft: p.green[900],
  focus: p.blue[300],
  infoBg: p.blue[900],
  infoText: p.blue[300],
  warningBg: p.amber[900],
  warningText: p.amber[300],
  dangerBg: p.red[900],
  dangerText: p.red[300],
  overlay: 'rgba(0, 0, 0, 0.6)',
};

export const colorsFor = (scheme: ColorScheme): ColorTokens => (scheme === 'dark' ? darkColors : lightColors);
