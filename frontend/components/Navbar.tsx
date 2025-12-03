import React from "react";
import { View, TouchableOpacity, Text, Image } from "react-native";
import { useRouter, useSegments } from "expo-router";
import { useUser } from "@/context/UserContext";
import { useLogout } from "@/hooks/useLogout";

/* Utility: detect if we are on root */
function isRoot(segments: string[]) {
    return segments.length === 0 || segments[0] === "";
}

export default function Navbar() {
    const router = useRouter();
    const segments = useSegments();
    const showBack = !isRoot(segments);
    const { user } = useUser();
    const handleLogout = useLogout(true);

    return (
        <View className="w-full flex-row items-center justify-between px-4 py-6 bg-red-500 shadow-md min-h-16">

            {/* Back Button */}
            {showBack ? (
                <TouchableOpacity onPress={() => router.back()}>
                    <Text className="text-blue-600 font-semibold">Back</Text>
                </TouchableOpacity>
            ) : (
                <View className="w-10" />
            )}

            {/* Message Button */}
            {user && (
                <TouchableOpacity onPress={() => router.push("/matches")}>
                    <Text className="text-2xl">💬</Text>
                </TouchableOpacity>
            )}

            {/* Logout Button / Profile Avatar */}
            {user ? (
                <TouchableOpacity onPress={() => router.push("/profile")}>
                    {user.avatar ? (
                        <Image
                            source={{ uri: user.avatar }}
                            className="w-10 h-10 rounded-full"
                        />
                    ) : (
                        <View className="w-10 h-10 rounded-full bg-gray-300 justify-center items-center">
                            <Text className="text-xl">👤</Text>
                        </View>
                    )}
                </TouchableOpacity>
            ) : (
                <TouchableOpacity onPress={handleLogout}>
                    <Text className="text-xl">🚪</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}
