import React from 'react';
import { Image, View, Text } from 'react-native';
import { Colors } from '@/constants/theme';

interface ProfileImageProps {
    uri?: string;
    size?: number;
}

export function ProfileImage({ uri, size = 48 }: ProfileImageProps) {
    if (!uri) {
        return (
            <View
                style={{
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor: Colors.lightGray,
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <Text style={{ fontSize: size * 0.5 }}>👤</Text>
            </View>
        );
    }

    return (
        <View
            style={{
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: Colors.lightGray,
                overflow: 'hidden',
            }}
        >
            <Image
                source={{ uri }}
                style={{
                    width: size,
                    height: size,
                }}
            />
        </View>
    );
}
