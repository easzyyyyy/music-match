import "@/global.css";

import React, {useEffect, useState} from "react";
import { View, Text, ScrollView, Image, ActivityIndicator } from "react-native";
import { getToken } from "@/lib/session";
import { router } from "expo-router";
import axios from "axios";
import { backendUrl } from "@/lib/config";

interface Match {
    userId: string;
    username: string;
    avatar: string;
    score: number;
}

export default function HomePage() {
    const [matches, setMatches] = useState<Match[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            const token = await getToken();

            // No token
            if (!token) {
                router.replace("/login");
                return;
            }

            try {
                setLoading(true);
                const res = await axios.get(`${backendUrl}/matches?limit=20&count=10`, {
                    headers: {
                        "authorization": `Bearer ${token}`,
                        "ngrok-skip-browser-warning": "true"
                    }
                });
                setMatches(res.data);
                setError(null);
            } catch (err) {
                console.error("Error fetching matches:", err);
                setError("Failed to load matches");
            } finally {
                setLoading(false);
            }
        }

        load();
    }, [])

    return (
        <View className="flex-1 bg-white">
            {loading && (
                <View className="flex-1 justify-center items-center">
                    <ActivityIndicator size="large" color="#2563eb" />
                </View>
            )}

            {error && (
                <View className="flex-1 justify-center items-center">
                    <Text className="text-red-500">{error}</Text>
                </View>
            )}

            {!loading && !error && (
                <ScrollView className="flex-1">
                    {matches.length === 0 ? (
                        <View className="flex-1 justify-center items-center p-4">
                            <Text className="text-gray-500">No matches found</Text>
                        </View>
                    ) : (
                        <View className="p-4">
                            {matches.map((match, index) => (
                                <View key={match.userId} className="mb-3 pb-3 border-b border-gray-200">
                                    <View className="flex-row items-center">
                                        <View className="mr-3">
                                            {match.avatar ? (
                                                <Image
                                                    source={{ uri: match.avatar }}
                                                    className="w-12 h-12 rounded-full"
                                                />
                                            ) : (
                                                <View className="w-12 h-12 rounded-full bg-gray-300 justify-center items-center"></View>
                                            )}
                                        </View>
                                        <View className="flex-1">
                                            <Text className="text-lg font-semibold">{match.username}</Text>
                                            <Text className="text-sm text-gray-600">
                                                Similarity: {(match.score * 100).toFixed(1)}%
                                            </Text>
                                        </View>
                                        <View className="bg-blue-100 px-3 py-1 rounded-full">
                                            <Text className="text-blue-600 font-bold">#{index + 1}</Text>
                                        </View>
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}
                </ScrollView>
            )}
        </View>
    );
}
