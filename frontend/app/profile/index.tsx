import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { getToken, clearToken } from "@/lib/session";
import { fetchSpotifyUser, fetchSpotifyTopArtists, fetchSpotifyTopTracks } from "@/lib/api/spotify";

type Track = {
    name: string;
    artists: string;
};

type Artist = {
    name: string;
};

export default function ProfilePage() {
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [displayName, setDisplayName] = useState<string | null>(null);
    const [topTracks, setTopTracks] = useState<Track[]>([]);
    const [topArtists, setTopArtists] = useState<Artist[]>([]);

    const handleLogout = async () => {
        await clearToken();
        router.replace("/login");
    };

    useEffect(() => {
        const loadData = async () => {
            const token = await getToken();

            // No token
            if (!token) {
                router.replace("/login");
                return;
            }

            try {
                // Fetch user profile
                const user = await fetchSpotifyUser();
                if (!user) throw new Error("Invalid token");
                setDisplayName(user.display_name);

                // Fetch top tracks
                const trackData = await fetchSpotifyTopTracks(5);
                if (!trackData) throw new Error("Invalid token");
                setTopTracks(
                    trackData.items.map((item: any) => ({
                        name: item.name,
                        artists: item.artists.map((a: any) => a.name).join(", ")
                    }))
                );

                // Fetch top artists
                const artistData = await fetchSpotifyTopArtists(5);
                if (!artistData) throw new Error("Invalid token");
                setTopArtists(artistData.items.map((i: any) => ({ name: i.name })));

                setLoading(false);
            } catch (err) {
                // Invalid or expired token
                await clearToken();
                router.replace("/login");
            }
        };

        loadData();
    }, []);

    // Loading screen
    if (loading) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" />
                <Text className="mt-4 text-gray-600">Loading your Spotify data...</Text>
            </View>
        );
    }

    // Data loaded
    return (
        <ScrollView className="flex-1 bg-white p-6">
            <View className="items-center mb-6">
                <Text className="text-xl font-bold mb-1">
                    {displayName ? `Hello, ${displayName}!` : ""}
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
