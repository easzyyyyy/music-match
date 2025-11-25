/**
 * MusicMatch Design System - Color Tokens
 * Organized with general colors first, then semantic/specific usage
 */

import { Platform } from 'react-native';

// ============================================================================
// GENERAL COLOR PALETTE
// ============================================================================

export const GeneralColors = {
  // Neutral Palette
  white: '#ffffff',
  lightGray: '#9BA1A6',
  darkGray: '#687076',

  // Brand Palette
  primary: '#CD2C58', // Primary Rose
  secondary: '#e06b80', // Rose Light
  accent: '#ffe6d4', // Peach
  orange: '#ffc69d',

  // UI Elements
  avatar: '#d9d9d9',
};

// ============================================================================
// SEMANTIC COLORS - Specific to Screens/Components
// ============================================================================

export const Colors = {
  // Login Screen
  login: {
    background: GeneralColors.primary, // #CD2C58
    buttonText: GeneralColors.white, // #ffffff
    buttonBackground: 'rgba(255, 230, 212, 0.75)',
  },

  // Profile Screen
  profile: {
    background: GeneralColors.accent, // #ffe6d4
    heading: GeneralColors.secondary, // #e06b80
    description: GeneralColors.white, // #ffffff
    listText: GeneralColors.white, // #ffffff
    button: GeneralColors.primary, // #CD2C58
    buttonLight: 'rgba(205, 44, 88, 0.2)', // #CD2C58 with 20% opacity
    gradientStart: 'rgba(205, 44, 88, 0.5)', // #CD2C58 with 50% opacity
    gradientMid: 'rgba(205, 44, 88, 0.35)', // #CD2C58 with 35% opacity
    gradientEnd: 'rgba(205, 44, 88, 0)', // #CD2C58 with 0% opacity
    titleShadow: 'rgba(205, 44, 88, 0.5)', // Text shadow for titles
  },

  // Match Screen
  match: {
    background: GeneralColors.accent, // #ffe6d4 - Pale Peach
    heading: GeneralColors.secondary, // #e06b80 - Rose Light for main titles (Pseudo, 75%, TOP TITRES)
    primary: GeneralColors.primary, // #CD2C58 - Primary Rose for LIKE/NOPE text
    descriptionText: GeneralColors.white, // #ffffff - White for description text
    listText: GeneralColors.white, // #ffffff - White for the titles/artists in the boxes
    backgroundButton: 'rgba(255, 198, 157, 0.5)', // #ffc69d (Orange) with 50% opacity
    circleColor: GeneralColors.white, // #ffffff - White for the circle background
  },
};

// ============================================================================
// TYPOGRAPHY
// ============================================================================

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
