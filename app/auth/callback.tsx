import { useAuthSession } from '@/providers/AuthProvider';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';

export default function AuthCallback() {
    const { signIn } = useAuthSession();
    const params = useLocalSearchParams();
    const router = useRouter();

    useEffect(() => {
        const token = params.token as string;
        console.log('[AuthCallback] Token received:', token);
        
        if (token) {
            console.log('[AuthCallback] Signing in with token...');
            signIn(token);
        } else {
            console.log('[AuthCallback] No token found, redirecting to login');
            router.replace('/login');
        }
    }, [params, signIn]);

    return (
        <View className="flex-1 items-center justify-center bg-white">
            <ActivityIndicator size="large" color="#667eea" />
            <Text className="mt-4 text-lg">Completing authentication...</Text>
            <Text className="mt-2 text-sm text-gray-500">Redirecting you to the app...</Text>
        </View>
    );
}
