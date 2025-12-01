import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { clearToken, getToken } from '@/lib/session';
import { useRouter } from 'expo-router';
import axios from 'axios';

type Track = {
    name: string;
    artists: string;
};

export default function ProfilePage() {
    const router = useRouter();
    const [topTracks, setTopTracks] = useState<Track[]>([]);

    const handleLogout = async () => {
        await clearToken();
        router.replace('/login');
    };

    // Fetch top 5 tracks from Spotify
    useEffect(() => {
        const fetchTopTracks = async () => {
            const token = await getToken();
            if (!token) return;

            try {
                const res = await axios.get('https://api.spotify.com/v1/me/top/tracks?limit=5', {
                    headers: { Authorization: `Bearer ${token}` },
                });

                const tracks = res.data.items.map((item: any) => ({
                    name: item.name,
                    artists: item.artists.map((a: any) => a.name).join(', '),
                }));

                setTopTracks(tracks);
            } catch (err: any) {
                console.error('Failed to fetch top tracks', err);

                // If unauthorized, clear token and redirect to login
                if (err.response?.status === 401) {
                    await clearToken();
                    router.replace('/login');
                }
            }
        };

        fetchTopTracks();
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.text}>Successfully logged in!</Text>

            <Text style={[styles.text, { fontWeight: 'bold' }]}>Your Top 5 Tracks:</Text>
            <FlatList
                data={topTracks}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item, index }) => (
                    <Text style={styles.trackText}>
                        {index + 1}. {item.name} - {item.artists}
                    </Text>
                )}
            />

            <View style={{ marginTop: 20 }}>
                <TouchableOpacity onPress={handleLogout} style={{ padding: 10, backgroundColor: '#007AFF', borderRadius: 5 }}>
                    <Text style={{ color: 'white', textAlign: 'center' }}>Logout</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
    text: { fontSize: 16, marginBottom: 10, textAlign: 'center' },
    trackText: { fontSize: 14, marginBottom: 4, textAlign: 'center' },
});
