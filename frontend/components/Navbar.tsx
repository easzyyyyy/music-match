import React, { useEffect, useState } from "react";
import { View, TouchableOpacity, Text, Image } from "react-native";
import { useRouter, useSegments } from "expo-router";
import { fetchSpotifyUser } from "@/lib/api/spotify";

/* Utility: detect if we are on root */
function isRoot(segments: string[]) {
    return segments.length === 0 || segments[0] === "";
}

export default function Navbar() {
    const router = useRouter();
    const segments = useSegments();
    const showBack = !isRoot(segments);

    const [avatar, setAvatar] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;

        /* Fetch user profile to get avatar */
        const loadProfile = async () => {
            const profile = await fetchSpotifyUser();
            if (mounted && profile?.images?.[0]?.url) {
                setAvatar(profile.images[0].url);
            }
        };

        loadProfile();
        return () => {
            mounted = false;
        };
    }, []);

    return (
        <View className="w-full flex-row items-center justify-between px-4 py-3 bg-white shadow-md">

            {/* Back Button */}
            {showBack ? (
                <TouchableOpacity onPress={() => router.back()}>
                    <Text className="text-blue-600 font-semibold">Back</Text>
                </TouchableOpacity>
            ) : (
                <View className="w-10" />
            )}

            {/* Profile Avatar */}
            <TouchableOpacity onPress={() => router.push("/profile")}>
                {avatar ? (
                    <Image
                        source={{ uri: avatar }}
                        className="w-10 h-10 rounded-full"
                    />
                ) : (
                    <View className="w-10 h-10 rounded-full bg-gray-300 items-center justify-center">
                        <Text className="text-gray-600 font-semibold">?</Text>
                    </View>
                )}
            </TouchableOpacity>
        </View>
    );
}
