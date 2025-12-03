import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Loading } from '@/components/Loading';
import { useUser } from '@/context/UserContext';
import { useLogout } from '@/hooks/useLogout';

export default function ProfilePage() {
    const { user, topTracks, topArtists, loading, error } = useUser();
    const handleLogout = useLogout(false);

    // Loading screen
    if (loading) {
        return <Loading />;
    }

    // Error state
    if (error) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <Text className="text-red-600 font-semibold mb-4">
                    Error: {error}
                </Text>
                <TouchableOpacity
                    onPress={handleLogout}
                    className="bg-red-500 px-5 py-3 rounded-lg"
                >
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
                    {user?.username ? `Hello, ${user.username}!` : ''}
                </Text>
                <Text className="text-gray-600">Your Spotify Profile</Text>
            </View>

            <Text className="text-lg font-semibold mb-2 text-center">
                Top 5 Tracks
            </Text>
            {topTracks.map((track, index) => (
                <Text key={index} className="text-center text-base mb-1">
                    {index + 1}. {track.name} – {track.artists}
                </Text>
            ))}

            <View className="h-6" />

            <Text className="text-lg font-semibold mb-2 text-center">
                Top 5 Artists
            </Text>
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
