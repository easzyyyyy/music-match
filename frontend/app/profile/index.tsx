import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Loading } from '@/components/Loading';
import { UsernameDisplay } from '@/components/UsernameDisplay';
import { EditableModal } from '@/components/EditableModal';
import { useUser } from '@/context/UserContext';
import { useLogout } from '@/hooks/useLogout';
import { useEditField } from '@/hooks/useEditField';
import { Colors } from '@/constants/theme';

export default function ProfilePage() {
    const { user, topTracks, topArtists, loading, error } = useUser();
    const handleLogout = useLogout(false);
    const description = useEditField(
        user?.description ||
            'Discover your musical soulmate! Swipe through profiles, find your perfect harmony, and connect with people who share your passion for music.'
    );

    // Loading screen
    if (loading) {
        return <Loading />;
    }

    // Error state
    if (error) {
        return (
            <View className="flex-1 justify-center items-center">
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
        <ScrollView className="flex-1 p-6">
            <View className="items-center mb-6">
                <UsernameDisplay username={user?.username} />

                {/* Editable User Description */}
                <TouchableOpacity
                    onPress={description.open}
                    style={{
                        marginTop: 8,
                        paddingHorizontal: 12,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                    }}
                >
                    <Text
                        style={{
                            color: Colors.white,
                            textShadowColor: 'rgba(0, 0, 0, 0.25)',
                            textShadowOffset: { width: 2, height: 2 },
                            textShadowRadius: 4,
                            fontSize: 16,
                            fontWeight: '400',
                            fontStyle: 'italic',
                            lineHeight: 18,
                            textAlign: 'center',
                            flex: 1,
                        }}
                    >
                        {description.value}
                    </Text>
                    <Text style={{ fontSize: 18 }}>✏️</Text>
                </TouchableOpacity>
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

            {/* Edit Description Modal */}
            <EditableModal
                visible={description.isModalVisible}
                title="Edit Description"
                value={description.value}
                onChange={description.setValue}
                onClose={description.close}
                onSave={description.close}
                placeholder="Enter your description..."
                multiline
                maxLength={200}
            />
        </ScrollView>
    );
}
