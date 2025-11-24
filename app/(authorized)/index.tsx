import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthSession } from '@/providers/AuthProvider';
import { BACKEND_URL } from '@/constants/config';
import { Colors } from '@/constants/theme';

interface TopItem {
  id: string;
  name: string;
  image: string;
  artist?: string;
}

export default function IndexScreen() {
    const router = useRouter();
    const { token } = useAuthSession();
    const [topTracks, setTopTracks] = useState<TopItem[]>([]);
    const [topArtists, setTopArtists] = useState<TopItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const headers = {
                    'Authorization': `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true'
                };

                const [tracksResponse, artistsResponse] = await Promise.all([
                    fetch(`${BACKEND_URL}/user/top/tracks`, { headers }),
                    fetch(`${BACKEND_URL}/user/top/artists`, { headers })
                ]);

                if (tracksResponse.ok) {
                    const tracks = await tracksResponse.json();
                    setTopTracks(tracks);
                }

                if (artistsResponse.ok) {
                    const artists = await artistsResponse.json();
                    setTopArtists(artists);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [token]);

    if (loading) {
        return (
            <View className="flex-1 items-center justify-center bg-white">
                <ActivityIndicator size="large" color={Colors.profile.button} />
            </View>
        );
    }

    return (
        <ScrollView className="flex-1 bg-white">
            <View className="px-4 pt-12 pb-8">
                {/* Header */}
                <View className="flex-row items-center justify-between mb-8">
                    <Text className="text-3xl font-bold" style={{ color: Colors.profile.heading }}>
                        MusicMatch
                    </Text>
                    <TouchableOpacity onPress={() => router.push('/(authorized)/profile')}>
                        <Text className="text-lg">👤</Text>
                    </TouchableOpacity>
                </View>

                {/* Top Tracks Section */}
                <View className="mb-8">
                    <Text className="text-xl font-bold mb-4" style={{ color: Colors.profile.heading }}>
                        Vos titres favoris
                    </Text>
                    {topTracks.length > 0 ? (
                        topTracks.map((track, index) => (
                            <View key={track.id} className="flex-row items-center mb-3 p-3 bg-gray-50 rounded-lg">
                                <Text className="text-lg font-bold mr-3 w-6" style={{ color: Colors.profile.button }}>
                                    {index + 1}
                                </Text>
                                <Image
                                    source={{ uri: track.image }}
                                    className="w-12 h-12 rounded-md mr-3"
                                />
                                <View className="flex-1">
                                    <Text className="font-semibold text-base" numberOfLines={1}>
                                        {track.name}
                                    </Text>
                                    {track.artist && (
                                        <Text className="text-gray-600 text-sm" numberOfLines={1}>
                                            {track.artist}
                                        </Text>
                                    )}
                                </View>
                            </View>
                        ))
                    ) : (
                        <Text className="text-gray-500 text-center py-4">Aucune donnée disponible</Text>
                    )}
                </View>

                {/* Top Artists Section */}
                <View className="mb-8">
                    <Text className="text-xl font-bold mb-4" style={{ color: Colors.profile.heading }}>
                        Vos artistes favoris
                    </Text>
                    {topArtists.length > 0 ? (
                        topArtists.map((artist, index) => (
                            <View key={artist.id} className="flex-row items-center mb-3 p-3 bg-gray-50 rounded-lg">
                                <Text className="text-lg font-bold mr-3 w-6" style={{ color: Colors.profile.button }}>
                                    {index + 1}
                                </Text>
                                <Image
                                    source={{ uri: artist.image }}
                                    className="w-12 h-12 rounded-full mr-3"
                                />
                                <Text className="font-semibold text-base flex-1" numberOfLines={1}>
                                    {artist.name}
                                </Text>
                            </View>
                        ))
                    ) : (
                        <Text className="text-gray-500 text-center py-4">Aucune donnée disponible</Text>
                    )}
                </View>
            </View>
        </ScrollView>
    );
}
