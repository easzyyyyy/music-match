import React from 'react';
import { Text } from 'react-native';
import { Colors, Fonts } from '@/constants/theme';

interface UsernameDisplayProps {
    username?: string | null;
}

export function UsernameDisplay({ username }: UsernameDisplayProps) {
    const displayName = username || 'Hello !';

    return (
        <Text
            style={{
                marginBottom: 20,
                fontSize: 30,
                fontWeight: '700',
                color: Colors.primary,
                fontFamily: Fonts.sans,
            }}
        >
            {displayName}
        </Text>
    );
}
