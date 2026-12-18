/** 4-pt spacing scale. */
export const space = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64 } as const;

export const radius = { sm: 6, md: 10, lg: 14, xl: 20, pill: 999 } as const;

export const fontSize = { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, '2xl': 28, '3xl': 36, '4xl': 44 } as const;

export const lineHeight = { xs: 16, sm: 20, md: 24, lg: 26, xl: 28, '2xl': 34, '3xl': 42, '4xl': 50 } as const;

export const fontWeight = { regular: '400', medium: '500', semibold: '600', bold: '700' } as const;

export const motion = { fast: 120, base: 200, slow: 320 } as const;

/** Minimum touch target (Material: 48dp). */
export const touchTarget = 48;

export const zIndex = { base: 0, sticky: 10, overlay: 100, toast: 1000 } as const;
