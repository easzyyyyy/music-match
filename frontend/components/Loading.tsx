import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { Colors, Fonts } from '@/constants/theme';

const loadingMessages = [
    '🎵 Matchmaking musical en cours...',
    '🎶 En train de trouver ton âme soeur musicale...',
    '💿 Syncing your vibes...',
    '🎤 En train de décrypter vos goûts musicaux...',
    '🎧 Cherchons la harmonie parfaite...',
    '🎼 Analyzing musical chemistry...',
    '🔥 En train de créer de la magie...',
    '✨ Finding your perfect match...',
    '🎯 Matching your music taste...',
    '🎸 Préparation de la rencontre...',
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
                    textShadowColor: 'rgba(0, 0, 0, 0.25)',
                    textShadowOffset: { width: 2, height: 2 },
                    textShadowRadius: 4,
                }}
            >
                {randomMessage}
            </Text>
        </View>
    );
}
