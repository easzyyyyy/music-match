import React from 'react';
import { View, Button } from 'react-native';
import {useRouter} from 'expo-router';

export default function IndexScreen() {
    const router = useRouter();

    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Button title="Profile" onPress={() => router.push('/(authorized)/profile')} />
        </View>
    );
}
