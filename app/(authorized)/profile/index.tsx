import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useAuthSession } from '@/providers/AuthProvider';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import { TopList } from '@/components/top-list';

const topTitres = [
    { id: 1, label: "Titres 1" },
    { id: 2, label: "Titres 2" },
    { id: 3, label: "Titres 3" },
    { id: 4, label: "Titres 4" },
    { id: 5, label: "Titres 5" },
];

const topArtistes = [
    { id: 1, label: "Artiste 1" },
    { id: 2, label: "Artiste 5" },
    { id: 3, label: "Artiste 4" },
    { id: 4, label: "Artiste 3" },
    { id: 5, label: "Artiste 2" },
];

const descriptionText = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";

export default function ProfileScreen() {
    const { signOut, token } = useAuthSession();
    const router = useRouter();

    return (
        <ScrollView
            className="flex-1"
            style={{ backgroundColor: Colors.profile.background }}
        >
            {/* Header */}
            <View className="flex-row items-center justify-between px-4 pt-5 pb-4">
                <TouchableOpacity onPress={() => router.back()}>
                    <Text className="text-2xl">←</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={signOut}>
                    <Text className="text-2xl">⚙️</Text>
                </TouchableOpacity>
            </View>

            {/* Main Content */}
            <View className="px-4 pb-8">
                {/* Pseudo Section */}
                <View className="mb-6 flex-row items-center justify-center gap-2">
                    <Text
                        className="text-3xl font-semibold"
                        style={{ color: Colors.profile.heading }}
                    >
                        {token || 'Pseudo'}
                    </Text>
                    <TouchableOpacity>
                        <Text className="text-lg">✏️</Text>
                    </TouchableOpacity>
                </View>

                {/* Description Section */}
                <View className="mb-8 flex-row gap-2">
                    <Text
                        className="flex-1 text-base italic leading-5 drop-shadow-md"
                        style={{ color: Colors.profile.description }}
                    >
                        {descriptionText}
                    </Text>
                    <TouchableOpacity>
                        <Text className="text-lg">✏️</Text>
                    </TouchableOpacity>
                </View>

                {/* Top Titres and Artistes */}
                <View className="flex-row gap-3">
                    <TopList title="TOP TITRES" items={topTitres} />
                    <TopList title="TOP ARTISTES" items={topArtistes} />
                </View>

                {/* Logout Button */}
                <TouchableOpacity
                    onPress={signOut}
                    className="mt-8 rounded-full py-3 px-6 items-center"
                    style={{ backgroundColor: Colors.profile.heading }}
                >
                    <Text className="text-white font-bold text-lg">Logout</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}
