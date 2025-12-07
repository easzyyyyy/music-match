/**
 * MusicMatch Design System - Color Tokens
 * Organized with general colors first, then semantic/specific usage
 */

import { Platform } from 'react-native';

// ============================================================================
// TYPES
// ============================================================================

type ColorPalette = {
    white: string;
    black: string;
    lightGray: string;
    darkGray: string;
    primary: string;
    secondary: string;
    accent: string;
    orange: string;
    avatar: string;
};

// ============================================================================
// GENERAL COLOR PALETTE
// ============================================================================

export const GeneralColors: ColorPalette = {
    // Neutral Palette
    white: '#ffffff',
    black: '#000000',
    lightGray: '#9BA1A6',
    darkGray: '#687076',

    // Brand Palette
    primary: '#CD2C58', // Primary Rose
    secondary: '#e06b80', // Rose Light
    accent: '#ffe6d4', // Peach
    orange: '#ffc69d',

    // UI Elements
    avatar: '#d9d9d9',
} as const;

// ============================================================================
// OPACITY UTILITY
// ============================================================================

/**
 * Creates a color with specified opacity (0-100)
 * @example opacity(GeneralColors.primary, 50) // 50% opacity
 */
export const opacity = (color: string, percent: number): string => {
    const value = Math.max(0, Math.min(100, percent)) / 100;
    return `rgba(${parseInt(color.slice(1, 3), 16)}, ${parseInt(
        color.slice(3, 5),
        16
    )}, ${parseInt(color.slice(5, 7), 16)}, ${value})`;
};

// ============================================================================
// SEMANTIC COLORS - Specific to Screens/Components
// ============================================================================

export const Colors = {
    // General/Shared Colors
    white: GeneralColors.white,
    black: GeneralColors.black,
    lightGray: GeneralColors.lightGray,
    darkGray: GeneralColors.darkGray,
    primary: GeneralColors.primary,
    secondary: GeneralColors.secondary,
    accent: GeneralColors.accent,
    orange: GeneralColors.orange,
    avatar: GeneralColors.avatar,

    // Shadow colors (with opacity)
    blackShadow: opacity(GeneralColors.black, 25),
    primaryShadow: opacity(GeneralColors.primary, 50),

    // Auth/Callback Screen
    auth: {
        background: GeneralColors.white,
        loadingColor: GeneralColors.secondary,
        text: GeneralColors.black,
        subtext: GeneralColors.darkGray,
    },

    // Login Screen
    login: {
        background: GeneralColors.primary,
        buttonText: GeneralColors.white,
        buttonBackground: opacity(GeneralColors.accent, 75),
    },

    // Profile Screen
    profile: {
        background: GeneralColors.accent,
        heading: GeneralColors.secondary,
        description: GeneralColors.white,
        listText: GeneralColors.white,
        button: GeneralColors.primary,
        buttonLight: opacity(GeneralColors.primary, 20),
        gradientStart: opacity(GeneralColors.primary, 50),
        gradientMid: opacity(GeneralColors.primary, 35),
        gradientEnd: opacity(GeneralColors.primary, 0),
        titleShadow: opacity(GeneralColors.primary, 50),
    },

    // Match Screen
    match: {
        background: GeneralColors.accent,
        heading: GeneralColors.secondary,
        primary: GeneralColors.primary,
        descriptionText: GeneralColors.white,
        listText: GeneralColors.white,
        backgroundButton: opacity(GeneralColors.orange, 50),
        circleColor: GeneralColors.white,
        textShadow: opacity(GeneralColors.primary, 50),
    },

    // Messages Screen
    messages: {
        background: GeneralColors.accent,
        pseudo: GeneralColors.secondary,
        messageText: GeneralColors.white,
        timestamp: GeneralColors.white,
        searchBackground: opacity(GeneralColors.white, 35),
        searchPlaceholder: GeneralColors.white,
        accountButton: opacity(GeneralColors.orange, 50),
        unreadIndicator: GeneralColors.primary,
        currentUserBubble: opacity(GeneralColors.secondary, 75),
        otherUserBubble: opacity(GeneralColors.orange, 75),
        sendIconDisabled: opacity(GeneralColors.white, 50),
        dateSeparatorShadow: opacity(GeneralColors.black, 25),
        timestampText: opacity(GeneralColors.white, 75),
    },

    // Roland Gamos Game Screen
    game: {
        background: GeneralColors.accent,
        heading: GeneralColors.secondary,
        statusBackground: opacity(GeneralColors.primary, 20),
        statusText: GeneralColors.white,
        statusSubtext: opacity(GeneralColors.white, 70),
        currentUserBubble: opacity(GeneralColors.secondary, 75),
        opponentBubble: opacity(GeneralColors.orange, 75),
        bubbleText: GeneralColors.white,
        bubbleSubtext: opacity(GeneralColors.white, 70),
        arrow: GeneralColors.secondary,
        inputBackground: opacity(GeneralColors.orange, 50),
        inputText: GeneralColors.white,
        inputPlaceholder: opacity(GeneralColors.white, 60),
        sendButtonActive: GeneralColors.secondary,
        sendButtonDisabled: GeneralColors.lightGray,
        sendButtonText: GeneralColors.white,
        helpText: opacity(GeneralColors.white, 50),
        loadingIndicator: GeneralColors.secondary,
        backButton: GeneralColors.primary,
    },
} as const;

// ============================================================================
// TYPOGRAPHY
// ============================================================================

export const Fonts = Platform.select({
    ios: {
        sans: 'Roboto-Bold',
        serif: 'Roboto-Bold',
        rounded: 'Roboto-Bold',
        mono: 'Roboto-Bold',
    },
    default: {
        sans: 'Roboto-Bold',
        serif: 'Roboto-Bold',
        rounded: 'Roboto-Bold',
        mono: 'Roboto-Bold',
    },
    web: {
        sans: "Roboto-Bold, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
        serif: "Roboto-Bold, Georgia, 'Times New Roman', serif",
        rounded:
            "Roboto-Bold, 'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
        mono: "Roboto-Bold, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
    },
});
