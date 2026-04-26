export const COLORS = {
  primary: '#7C3AED',
  primaryLight: '#9D68F5',
  primaryDark: '#5B21B6',
  secondary: '#4F46E5',
  income: '#10B981',
  incomeLight: '#D1FAE5',
  expense: '#F43F5E',
  expenseLight: '#FFE4E8',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',

  dark: {
    bg: '#0C0C1E',
    bgSecondary: '#12122A',
    card: '#1A1A32',
    card2: '#20203C',
    border: '#2D2D4E',
    text: '#FFFFFF',
    textSecondary: '#94A3B8',
    textMuted: '#4A4A6A',
  },
  light: {
    bg: '#F4F4FF',
    bgSecondary: '#EBEBFF',
    card: '#FFFFFF',
    card2: '#F0EDFF',
    border: '#E2E8F0',
    text: '#1A1A2E',
    textSecondary: '#64748B',
    textMuted: '#CBD5E1',
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 999,
};

export const FONT_SIZE = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  display: 42,
};

export const Colors = {
  light: {
    text: COLORS.light.text,
    background: COLORS.light.bg,
    tint: COLORS.primary,
    icon: COLORS.light.textSecondary,
    tabIconDefault: COLORS.light.textSecondary,
    tabIconSelected: COLORS.primary,
  },
  dark: {
    text: COLORS.dark.text,
    background: COLORS.dark.bg,
    tint: COLORS.primary,
    icon: COLORS.dark.textSecondary,
    tabIconDefault: COLORS.dark.textSecondary,
    tabIconSelected: COLORS.primary,
  },
};
