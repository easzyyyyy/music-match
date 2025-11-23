import React from 'react';
import { View, Button } from 'react-native';
import { useRouter } from 'expo-router';

export default function IndexScreen() {
    const router = useRouter();

    return (
        <View className="flex-1 items-center justify-center bg-white">
            <Button title="Profile" onPress={() => router.push('/(authorized)/profile')} />
        </View>
    );
}
