import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { clearToken } from "@/lib/session";
import { useUser } from "@/context/UserContext";

export default function ProfilePage() {
    const router = useRouter();
    const { user, topTracks, topArtists, loading, error } = useUser();

    const handleLogout = async () => {
        await clearToken();
        router.replace("/login");
    };

    // Loading screen
    if (loading) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" />
                <Text className="mt-4 text-gray-600">Loading your Spotify data...</Text>
            </View>
        );
    }

    // Error state
    if (error) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <Text className="text-red-600 font-semibold mb-4">Error: {error}</Text>
                <TouchableOpacity onPress={handleLogout} className="bg-red-500 px-5 py-3 rounded-lg">
                    <Text className="text-white font-semibold">Logout</Text>
                </TouchableOpacity>
            </View>
        );
    }

    // Data loaded
    return (
        <ScrollView className="flex-1 bg-white p-6">
            <View className="items-center mb-6">
                <Text className="text-xl font-bold mb-1">
                    {user?.display_name ? `Hello, ${user.display_name}!` : ""}
                </Text>
                <Text className="text-gray-600">Your Spotify Profile</Text>
            </View>

            <Text className="text-lg font-semibold mb-2 text-center">Top 5 Tracks</Text>
            {topTracks.map((track, index) => (
                <Text key={index} className="text-center text-base mb-1">
                    {index + 1}. {track.name} – {track.artists}
                </Text>
            ))}

            <View className="h-6" />

            <Text className="text-lg font-semibold mb-2 text-center">Top 5 Artists</Text>
            {topArtists.map((artist, index) => (
                <Text key={index} className="text-center text-base mb-1">
                    {index + 1}. {artist.name}
                </Text>
            ))}

            <View className="mt-10 items-center">
                <TouchableOpacity
                    onPress={handleLogout}
                    className="bg-red-500 px-5 py-3 rounded-lg"
                >
                    <Text className="text-white font-semibold">Logout</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}
