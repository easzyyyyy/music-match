import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Colors } from '@/constants/theme';
import { ItalicText } from '@/components/ItalicText';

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
            <ItalicText style={{ marginTop: 16 }}>{randomMessage}</ItalicText>
        </View>
    );
}
