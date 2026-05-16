/**
 * Color constants for the ARA app
 * Converted from Flutter: lib/constants/mqcolors.dart + app_theme.dart
 */

export const Colors = {
  // Brand colors
  primary: '#F44336',       // Colors.red
  primaryDark: '#D32F2F',
  accent: '#E53935',
  pinkAccent: '#FF4081',

  // Light theme
  light: {
    background: '#FFFFFF',
    surface: '#FFFFFF',
    card: '#F5F5F5',
    text: '#212121',
    textSecondary: '#757575',
    border: '#E0E0E0',
    divider: '#E0E0E0',
    hint: '#9E9E9E',
    inputFill: '#EEEEEE',
  },

  // Dark theme
  dark: {
    background: '#000000',
    surface: '#212121',
    card: '#212121',
    text: '#FFFFFF',
    textSecondary: '#BDBDBD',
    border: '#616161',
    divider: '#616161',
    hint: '#9E9E9E',
    inputFill: '#212121',
  },

  // Common colors
  white: '#FFFFFF',
  black: '#000000',
  red: '#F44336',
  green: '#4CAF50',
  blue: '#2196F3',
  grey: {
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

  // Legacy colors from mqcolors
  tabbarBackground: '#111111',
  secondaryApp: '#5E92F3',
  popupBackground: 'rgba(0,0,0,0.8)',
  buttonBackground: '#ADCCFA',
} as const;
