import '@/global.css';
import React, { useCallback, useEffect, useState } from 'react';
import { Slot, useSegments, useRouter } from 'expo-router';
import { View, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Navbar from '@/components/Navbar';
import { UserProvider } from '@/context/UserContext';
import { setupAuthSession } from '@/lib/auth';
import { getToken } from '@/lib/session';
import { Colors } from '@/constants/theme';
import { ErrorScreen } from '@/components/ErrorScreen';
import { PhoneMockupWrapper } from '@/components/PhoneMockupWrapper';
import { Loading } from '@/components/Loading';
import * as Sentry from '@sentry/react-native';
import { env } from '@/config/env';

// Initialize Sentry
if (env.EXPO_PUBLIC_SENTRY_DSN) {
    Sentry.init({
        dsn: env.EXPO_PUBLIC_SENTRY_DSN,
        debug: __DEV__,
        environment: __DEV__ ? 'development' : 'production',
        tracesSampleRate: __DEV__ ? 1.0 : 0.1,
        enableAutoSessionTracking: true,
    });
}

export default function RootLayout() {
    const router = useRouter();
    const segments = useSegments();
    const [isReady, setIsReady] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const isLoginPage = segments[0] === 'login';
    const isWeb = Platform.OS === 'web';

    const getBackgroundColor = () => {
        if (isLoginPage) {
            return Colors.login.background;
        }
        return Colors.accent;
    };

    const initialize = useCallback(async () => {
        await setupAuthSession();

        if (!isLoginPage) {
            const token = await getToken();
            if (!token) {
                router.replace('/login');
                return;
            }
        }

        setIsReady(true);
    }, [isLoginPage, router]);

    useEffect(() => {
        initialize();
    }, [isLoginPage, initialize]);

    const content = (() => {
        if (error) {
            return (
                <View
                    style={{
                        flex: 1,
                        backgroundColor: Colors.accent,
                    }}
                >
                    <ErrorScreen
                        error={error}
                        onRetry={() => {
                            setError(null);
                            setIsReady(false);
                            initialize();
                        }}
                    />
                </View>
            );
        }

        if (!isReady) {
            return (
                <View
                    style={{
                        flex: 1,
                        backgroundColor: isWeb ? '#111' : Colors.accent,
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}
                >
                    {isWeb ? (
                        <ActivityIndicator size="large" color={Colors.white} />
                    ) : (
                        <Loading />
                    )}
                </View>
            );
        }

        return (
            <SafeAreaView
                style={{
                    flex: 1,
                    backgroundColor: getBackgroundColor(),
                    height: '100%',
                }}
            >
                <UserProvider>
                    {!isLoginPage && <Navbar />}
                    <Slot />
                </UserProvider>
            </SafeAreaView>
        );
    })();

    return (
        <PhoneMockupWrapper isLoginPage={isLoginPage}>
            {content}
        </PhoneMockupWrapper>
    );
}
