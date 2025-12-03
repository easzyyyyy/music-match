import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { Colors, Fonts } from '@/constants/theme';
import { createTextShadow } from '@/lib/textShadow';

const loadingMessages = [
    '🎵 Matchmaking musical in progress...',
    '🎶 Finding your musical soulmate...',
    '💿 Syncing your vibes...',
    '🎤 Deciphering your music taste...',
    '🎧 Seeking perfect harmony...',
    '🎼 Analyzing musical chemistry...',
    '🔥 Creating magic...',
    '✨ Finding your perfect match...',
    '🎯 Matching your music taste...',
    '🎸 Preparing the encounter...',
];

interface LoadingProps {
    size?: 'small' | 'large';
    message?: string;
}

export function Loading({ size = 'large', message }: LoadingProps) {
    const randomMessage =
        message ||
        loadingMessages[Math.floor(Math.random() * loadingMessages.length)];

    return (
        <View
            style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
            }}
        >
            <ActivityIndicator size={size} color={Colors.white} />
            <Text
                style={{
                    marginTop: 16,
                    fontSize: 16,
                    color: Colors.white,
                    textAlign: 'center',
                    fontFamily: Fonts.sans,
                    fontWeight: '600',
                    ...createTextShadow({
                        color: 'rgba(0, 0, 0, 0.25)',
                        offsetWidth: 2,
                        offsetHeight: 2,
                        radius: 4,
                    }),
                }}
            >
                {randomMessage}
            </Text>
        </View>
    );
}
