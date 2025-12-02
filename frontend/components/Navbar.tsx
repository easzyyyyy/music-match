import React from "react";
import { View, TouchableOpacity, Text, Image } from "react-native";
import { useRouter, useSegments } from "expo-router";
import { useUser } from "@/context/UserContext";

/* Utility: detect if we are on root */
function isRoot(segments: string[]) {
    return segments.length === 0 || segments[0] === "";
}

export default function Navbar() {
    const router = useRouter();
    const segments = useSegments();
    const showBack = !isRoot(segments);
    const { user } = useUser();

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

            {/* Message Button (Right Side) */}
            <TouchableOpacity onPress={() => router.push("/matches")}>
                <Text className="text-2xl">💬</Text>
            </TouchableOpacity>

            {/* Profile Avatar */}
            {user?.avatar && (
                <TouchableOpacity onPress={() => router.push("/profile")}>
                    <Image
                        source={{ uri: user.avatar }}
                        className="w-10 h-10 rounded-full"
                    />
                </TouchableOpacity>
            )}
        </View>
    );
}
