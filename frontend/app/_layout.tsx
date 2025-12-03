import "@/global.css";

import React, { useEffect, useState } from "react";
import { Slot, useSegments, useRouter } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Navbar from "@/components/Navbar";
import { UserProvider } from "@/context/UserContext";
import { setupAuthSession } from "@/lib/auth";
import { getToken } from "@/lib/session";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useWebFonts } from "@/hooks/useWebFonts";
import { Colors } from "@/constants/theme";

export default function RootLayout() {
    const router = useRouter();
    const segments = useSegments();
    const [isReady, setIsReady] = useState(false);
    const isLoginPage = segments[0] === "login";
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    // Load web fonts
    useWebFonts();

    // Determine background color based on current page
    const getBackgroundColor = () => {
        if (isLoginPage) {
            return colors.secondary;
        }
        return colors.background;
    };

    useEffect(() => {
        const initialize = async () => {
            // Initialize auth session handling
            await setupAuthSession();

            // Check token for protected routes
            if (!isLoginPage) {
                const token = await getToken();
                if (!token) {
                    router.replace("/login");
                    return;
                }
            }

            setIsReady(true);
        };

        initialize();
    }, [isLoginPage]);

    // Show loading screen while initializing
    if (!isReady) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: getBackgroundColor() }}>
            <UserProvider>
                {!isLoginPage && <Navbar />}
                <Slot />
            </UserProvider>
        </SafeAreaView>
    );
}
