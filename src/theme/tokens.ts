/**
 * Design tokens: every colour, spacing step, radius and font used in the app
 * lives here so screens never hard-code visual values.
 */

export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  primary: string;
  primaryPressed: string;
  primaryHighlight: string;
  primarySoft: string;
  onPrimary: string;
  onPrimaryMuted: string;
  headerTint: string;
  background: string;
  surface: string;
  input: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  border: string;
  skeleton: string;
  danger: string;
  dangerSoft: string;
  shadow: string;
}

export const lightColors: ThemeColors = {
  primary: '#4B9030',
  primaryPressed: '#3F7B28',
  primaryHighlight: '#5AA03C',
  primarySoft: '#EDF5E8',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: 'rgba(255,255,255,0.86)',
  headerTint: 'rgba(255,255,255,0.2)',
  background: '#F5F7F2',
  surface: '#FFFFFF',
  input: '#F1F3EE',
  text: '#1B1F17',
  textMuted: '#62675D',
  textSubtle: '#8A8F84',
  border: '#E1E6DB',
  skeleton: '#E7ECE3',
  danger: '#C13E2A',
  dangerSoft: '#FBEFEC',
  shadow: '#2F5A1E',
};

export const darkColors: ThemeColors = {
  primary: '#5AA03C',
  primaryPressed: '#4B9030',
  primaryHighlight: '#3E7A27',
  primarySoft: '#243320',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: 'rgba(255,255,255,0.82)',
  headerTint: 'rgba(255,255,255,0.16)',
  background: '#111510',
  surface: '#1B2019',
  input: '#242A21',
  text: '#EEF2EA',
  textMuted: '#A7AE9F',
  textSubtle: '#7E8577',
  border: '#2E352B',
  skeleton: '#262D23',
  danger: '#E2604B',
  dangerSoft: '#3A211C',
  shadow: '#000000',
};

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

/** Font family names match the .ttf file names in android/app/src/main/assets/fonts. */
export const fonts = {
  display: 'Fraunces-ExtraBold',
  serifSemiBold: 'Fraunces-SemiBold',
  serif: 'Fraunces-Light',
  sans: 'Inter-Regular',
  sansMedium: 'Inter-Medium',
  sansSemiBold: 'Inter-SemiBold',
  logo: 'RubikDirt-Regular',
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  display: 34,
  hero: 44,
} as const;

/** Minimum touch target (44pt iOS / 48dp Android). */
export const touchTarget = 48;

/** Forms and single-column content never grow wider than this on tablets. */
export const maxContentWidth = 560;

export interface Theme {
  mode: ThemeMode;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  fonts: typeof fonts;
  fontSize: typeof fontSize;
}

export const buildTheme = (mode: ThemeMode): Theme => ({
  mode,
  colors: mode === 'dark' ? darkColors : lightColors,
  spacing,
  radius,
  fonts,
  fontSize,
});
