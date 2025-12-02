import "@/global.css";

import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Image, ActivityIndicator, TouchableOpacity } from "react-native";
import { getToken } from "@/lib/session";
import { router } from "expo-router";
import { fetchMatches, recordDecision, getStatusDisplay, isDecided, type Match } from "@/lib/matchesService";
import { useMatchNotifications } from "@/hooks/useMatchNotifications";
import { useMatchHandlers } from "@/hooks/useMatchHandlers";
import { decodeJWT } from "@/lib/jwt";

export default function HomePage() {
    const [matches, setMatches] = useState<Match[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [userId, setUserId] = useState<string | null>(null);

    // Initialize: check token and fetch matches
    useEffect(() => {
        const load = async () => {
            const authToken = await getToken();

            // No token - redirect to login
            if (!authToken) {
                router.replace("/login");
                return;
            }

            setToken(authToken);

            // Extract userId from token
            const decoded = decodeJWT(authToken);
            if (decoded) {
                setUserId(decoded.userId || decoded.id);
            }

            loadMatches(authToken);
        };

        load();
    }, []);

    // Handle match callbacks
    const { handleMatchAccepted, handleMatchRefused } = useMatchHandlers({ setMatches });

    // Set up WebSocket notifications
    useMatchNotifications({
        userId,
        token,
        onMatchAccepted: handleMatchAccepted,
        onMatchRefused: handleMatchRefused
    });

    // Load matches from backend
    const loadMatches = async (authToken: string) => {
        try {
            setLoading(true);
            const data = await fetchMatches(authToken);
            setMatches(data);
            setError(null);
        } catch (err) {
            console.error("Error fetching matches:", err);
            setError("Failed to load matches");
        } finally {
            setLoading(false);
        }
    };

    // Handle match or refuse decision
    const handleDecision = async (userId: string, decision: "match" | "refused") => {
        if (!token) return;

        try {
            await recordDecision(userId, decision, token);
            // Refresh matches list after decision
            setTimeout(() => loadMatches(token), 500);
        } catch (err) {
            console.error("Error recording decision:", err);
        }
    };

    return (
        <View className="flex-1 bg-white">
            <View className="p-4 bg-blue-600">
                <Text className="text-2xl font-bold text-white">Your Matches</Text>
            </View>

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
                            {matches.map((match) => {
                                const statusDisplay = getStatusDisplay(match.status);
                                const decided = isDecided(match.status);

                                return (
                                    <View key={match.userId} className="mb-4 pb-4 border-b border-gray-200">
                                        <View className="flex-row items-center justify-between">
                                            <View className="flex-row items-center flex-1">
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
                                            </View>
                                            {decided && statusDisplay ? (
                                                <View className="items-center">
                                                    <Text className="text-3xl">{statusDisplay.icon}</Text>
                                                    <Text className="text-xs text-gray-500 mt-1">{statusDisplay.label}</Text>
                                                </View>
                                            ) : (
                                                <View className="flex-row gap-2">
                                                    <TouchableOpacity
                                                        onPress={() => handleDecision(match.userId, "refused")}
                                                        className="bg-red-500 px-4 py-2 rounded-lg"
                                                    >
                                                        <Text className="text-white font-semibold">Next</Text>
                                                    </TouchableOpacity>
                                                    <TouchableOpacity
                                                        onPress={() => handleDecision(match.userId, "match")}
                                                        className="bg-green-500 px-4 py-2 rounded-lg"
                                                    >
                                                        <Text className="text-white font-semibold">Match</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                );
                            })}
                        </View>
                    )}
                </ScrollView>
            )}
        </View>
    );
}
