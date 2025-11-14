import React from 'react';
import { View, Button, Text } from 'react-native';
import { useAuthSession } from '@/providers/AuthProvider';
import {router} from 'expo-router';

export default function ProfileScreen() {
    const { signOut, token } = useAuthSession();

    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Profile de {token}</Text>
            <Button title="Logout" onPress={signOut} />
        </View>
    );
}

// Bouton retour en haut à gauche
export const unstable_settings = {
    headerLeft: () => (
        <Button title="Retour" onPress={() => router.back()} />
    ),
};
