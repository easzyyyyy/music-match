import React from 'react';
import { View, Button, Text } from 'react-native';
import { useAuthSession } from '@/providers/AuthProvider';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
    const { signOut, token } = useAuthSession();
    const router = useRouter();

    return (
        <View className="flex-1 items-center justify-center bg-white">
            {/* Display the user's token */}
            <Text>Profile de {token}</Text>

            {/* Simple back button to navigate to the previous screen */}
            <Button title="Back" onPress={() => router.back()} />

            {/* Logout button to clear auth and redirect */}
            <Button title="Logout" onPress={signOut} />
        </View>
    );
}
