import { useAuthSession } from '@/providers/AuthProvider';
import { Redirect, Stack } from 'expo-router';
import { Text } from 'react-native';
import React, { ReactNode } from 'react';
import { SHOW_HEADERS } from '@/constants/config';
import IndexScreen from './index'; // relatif au layout

export default function RootLayout(): ReactNode {
    const { token, isLoading } = useAuthSession();

    if (isLoading) {
        return <Text>Loading...</Text>;
    }

    if (!token) {
        return <Redirect href="/login" />;
    }

    return (
        <Stack screenOptions={{ headerShown: SHOW_HEADERS }}>
            <Stack.Screen
                name="index"
                options={{ title: 'Home' }}
            />
        </Stack>
    );
}
