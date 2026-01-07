import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const colors = {
  // Primary - Deep Moroccan Blue
  primary: '#1a4d7c',
  primaryLight: '#2d6da3',
  primaryDark: '#0f3355',

  // Secondary - Zellij Terracotta
  secondary: '#c65d3b',
  secondaryLight: '#e07a5a',
  secondaryDark: '#9a4528',

  // Accent - Mint Green
  accent: '#3db39e',
  accentLight: '#5ec9b5',
  accentDark: '#2a8a78',

  // City taxi colors
  cities: {
    casablanca: '#E53935', // Red
    marrakech: '#FFB300', // Yellow
    rabat: '#1E88E5', // Blue
    tangier: '#43A047', // Green
    fes: '#6D4C41', // Brown
    agadir: '#FB8C00', // Orange
    meknes: '#8E24AA', // Purple
    oujda: '#00897B', // Teal
  },

  // Neutral
  white: '#FFFFFF',
  black: '#000000',
  gray: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },

  // Semantic
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',

  // Rating stars
  star: '#FFC107',

  // Background
  background: '#F5F7FA',
  card: '#FFFFFF',

  // Text
  text: '#212121',
  textSecondary: '#757575',
  textLight: '#9E9E9E',
  textOnPrimary: '#FFFFFF',

  // Border
  border: '#E0E0E0',
  divider: '#EEEEEE',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const typography = {
  // Arabic-friendly font family
  fontFamily: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
  },

  sizes: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 24,
    xxxl: 32,
    title: 40,
  },

  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
};

export const layout = {
  screenWidth: width,
  screenHeight: height,
  isSmallDevice: width < 375,
  headerHeight: 56,
  tabBarHeight: 60,
  buttonHeight: 56,
  inputHeight: 56,
  mapHeight: height * 0.5,
};

// Dark theme colors
export const darkColors = {
  ...colors,
  background: '#121212',
  card: '#1E1E1E',
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
  textLight: '#808080',
  border: '#2C2C2C',
  divider: '#2C2C2C',
};

export const theme = {
  colors,
  darkColors,
  spacing,
  borderRadius,
  typography,
  shadows,
  layout,
};

export type Theme = typeof theme;
export type Colors = typeof colors;

export default theme;
