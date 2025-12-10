import '@/global.css';

import React, { useCallback, useEffect, useState } from 'react';
import { Slot, useSegments, useRouter } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Navbar from '@/components/Navbar';
import { Loading } from '@/components/Loading';
import { UserProvider } from '@/context/UserContext';
import { setupAuthSession } from '@/lib/auth';
import { getToken } from '@/lib/session';
import { Colors } from '@/constants/theme';
import { ErrorScreen } from '@/components/ErrorScreen';

export default function RootLayout() {
    const router = useRouter();
    const segments = useSegments();
    const [isReady, setIsReady] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const isLoginPage = segments[0] === 'login';

    // Determine background color based on current page
    const getBackgroundColor = () => {
        if (isLoginPage) {
            return Colors.login.background;
        }
        return Colors.accent;
    };

    const initialize = useCallback(async () => {
        // Initialize auth session handling
        await setupAuthSession();

        // Check token for protected routes (always)
        if (!isLoginPage) {
            const token = await getToken();
            if (!token) {
                router.replace('/login');
                return;
            }
        }

        setIsReady(true);
    }, [isLoginPage, router]);

    // Run initialization on mount
    useEffect(() => {
        initialize();
    }, [isLoginPage, initialize]);

    // Show error screen if error occurs
    if (error) {
        return (
            <View style={{ flex: 1, backgroundColor: Colors.accent }}>
                <ErrorScreen
                    error={error}
                    onRetry={() => {
                        setError(null);
                        setIsReady(false);
                        // Re-run initialization
                        initialize();
                    }}
                />
            </View>
        );
    }

    // Show loading screen while initializing
    if (!isReady) {
        return (
            <View style={{ flex: 1, backgroundColor: Colors.accent }}>
                <Loading />
            </View>
        );
    }

    return (
        <SafeAreaView
            style={{
                flex: 1,
                backgroundColor: getBackgroundColor(),
            }}
        >
            <UserProvider>
                {!isLoginPage && <Navbar />}
                <Slot />
            </UserProvider>
        </SafeAreaView>
    );
}
