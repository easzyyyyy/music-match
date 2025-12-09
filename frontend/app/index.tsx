import '@/global.css';

import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { getToken } from '@/lib/session';
import { decodeJWT } from '@/lib/jwt';
import { Loading } from '@/components/Loading';
import { SwipeContainer } from '@/components/SwipeContainer';
import { ErrorScreen } from '@/components/ErrorScreen';
import { useMatchNotifications } from '@/hooks/useMatchNotifications';

export default function HomePage() {
    const [token, setToken] = useState<string | null>(null);
    const [userId, setUserId] = useState<string | null>(null);
    const [isReady, setIsReady] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Initialize: extract user ID from token for WebSocket notifications
    useEffect(() => {
        const load = async () => {
            const authToken = await getToken();
            if (!authToken) return;

            setToken(authToken);

            // Extract userId from token for WebSocket notifications
            const decoded = decodeJWT(authToken);
            if (decoded) {
                const extractedUserId = decoded.userId || decoded.id;
                setUserId(extractedUserId);
            }

            setIsReady(true);
        };

        load();
    }, []);

    // Set up WebSocket notifications
    useMatchNotifications({
        userId,
        token,
    });

    if (!isReady || !token || !userId) {
        return <Loading />;
    }

    if (error) {
        return <ErrorScreen error={error} onRetry={() => setError(null)} />;
    }

    return (
        <View className="flex-1">
            <SwipeContainer
                authToken={token}
                onError={setError}
                onNoMoreCards={() => {
                    console.log('No more profiles to swipe');
                }}
            />
        </View>
    );
}
