/** Shared visual tokens. StyleSheet-based in Phase 0; styling library deferred. */

export const palette = {
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  success: '#15803D',
  warning: '#B45309',
  danger: '#B91C1C',
  white: '#FFFFFF',
  slate50: '#F8FAFC',
  slate100: '#F1F5F9',
  slate200: '#E2E8F0',
  slate500: '#64748B',
  slate700: '#334155',
  slate900: '#0F172A',
} as const;

export interface AppColors {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
}

export const lightColors: AppColors = {
  background: palette.slate50,
  surface: palette.white,
  text: palette.slate900,
  textMuted: palette.slate500,
  border: palette.slate200,
};

export const darkColors: AppColors = {
  background: palette.slate900,
  surface: '#1E293B',
  text: palette.slate50,
  textMuted: '#94A3B8',
  border: palette.slate700,
};

export function colorsFor(scheme: 'light' | 'dark' | null): AppColors {
  return scheme === 'dark' ? darkColors : lightColors;
}
