import React from "react";
import { View, TouchableOpacity, Text } from "react-native";
import { useRouter } from "expo-router";

import { loginWithSpotify } from '@/lib/auth';
import { useResponsiveWidth } from '@/hooks/useResponsiveWidth';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function LoginPage() {
    const router = useRouter();
    const buttonContainerWidth = useResponsiveWidth();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    // Handle login button press for a specific music service
    const handleLogin = async () => {
        const token = await loginWithSpotify();
        if (token) router.replace("/"); // Redirect to home after successful login
    };

    const services: { label: string }[] = [
        { label: "Spotify" },
        { label: "YouTube Music" },
        { label: "Apple Music" },
        { label: "SoundCloud" },
    ];

    return (
        <View
            style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: colors.secondary,
            }}
            >
            <View style={{ width: buttonContainerWidth }}>
                {services.map((svc, idx) => (
                    <TouchableOpacity
                        key={idx}
                        onPress={() => handleLogin()}
                        style={{
                            height: 56,
                            backgroundColor: colors.primary,
                            borderRadius: 25,
                            marginBottom: idx === services.length - 1 ? 0 : 12,
                            justifyContent: "center",
                            alignItems: "center",
                        }}
                    >
                        <Text style={{
                            color: "white",
                            textAlign: "center",
                            fontWeight: "900",
                            fontFamily: "Roboto-Black",
                            fontSize: 30,
                            textTransform: "uppercase",
                        }}>
                            {svc.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}