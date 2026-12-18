/**
 * Raw palette. Nothing in the UI reads these directly: components use
 * semantic tokens (semantic.ts). When design.md lands, swap the values here
 * and in semantic.ts; component code stays the same.
 */
export const palette = {
  white: '#FFFFFF',
  black: '#000000',
  neutral: {
    0: '#FFFFFF',
    25: '#F7F8FA',
    50: '#F0F2F5',
    100: '#E3E6EB',
    200: '#CDD2D9',
    400: '#8A93A0',
    500: '#5F6876',
    600: '#4A5361',
    700: '#2A2F38',
    800: '#1C2027',
    850: '#14171C',
    900: '#0B0D10',
    950: '#06070A',
    text: '#0E1116',
    textDark: '#F2F4F7',
    secondaryDark: '#A9B1BD',
    mutedDark: '#8C95A3',
  },
  /** Naira green: anchored on the Nigerian flag green (#008751). */
  green: { 50: '#E3F4EA', 300: '#4FD18E', 500: '#1FA463', 600: '#00753F', 900: '#0B2A1A', 950: '#04140B' },
  amber: { 50: '#FFF4D6', 300: '#FFC94D', 800: '#7A4D00', 900: '#3A2A06' },
  blue: { 50: '#E5EEFF', 300: '#8DB4FF', 700: '#1E4FB8', 900: '#12244A' },
  red: { 50: '#FDECEA', 300: '#FF8A80', 700: '#B42318', 900: '#3D1414' },
} as const;
