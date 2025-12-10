import '@/global.css';

import React, { useState } from 'react';
import { View } from 'react-native';
import { SwipeContainer } from '@/components/SwipeContainer';
import { ErrorScreen } from '@/components/ErrorScreen';

export default function HomePage() {
    const [error, setError] = useState<string | null>(null);

    if (error) {
        return <ErrorScreen error={error} onRetry={() => setError(null)} />;
    }

    return (
        <View className="flex-1">
            <SwipeContainer
                onError={setError}
                onNoMoreCards={() => {
                    console.log('No more profiles to swipe');
                }}
            />
        </View>
    );
}
