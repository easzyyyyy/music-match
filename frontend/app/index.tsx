import "@/global.css";

import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { getToken } from "@/lib/session";
import { router } from "expo-router";
import { decodeJWT } from "@/lib/jwt";
import { SwipeContainer } from "@/components/SwipeContainer";
import { useMatchNotifications } from "@/hooks/useMatchNotifications";

export default function HomePage() {
    const [token, setToken] = useState<string | null>(null);
    const [userId, setUserId] = useState<string | null>(null);
    const [isReady, setIsReady] = useState(false);

    // Initialize: check token and extract user ID
    useEffect(() => {
        const load = async () => {
            const authToken = await getToken();

            // No token - redirect to login
            if (!authToken) {
                router.replace("/login");
                return;
            }

            setToken(authToken);

            // Extract userId from token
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
        token
    });

    if (!isReady || !token || !userId) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    return (
        <View className="flex-1 bg-white">
            <View className="p-4 bg-blue-600">
                <Text className="text-2xl font-bold text-white">Discover Profiles</Text>
            </View>

            <SwipeContainer
                authToken={token}
                userId={userId}
                onNoMoreCards={() => {
                    console.log("No more profiles to swipe");
                }}
            />
        </View>
    );
}
