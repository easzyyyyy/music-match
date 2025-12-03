import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Loading } from '@/components/Loading';
import { UsernameDisplay } from '@/components/UsernameDisplay';
import { EditableText } from '@/components/EditableText';
import { EditableModal } from '@/components/EditableModal';
import { TopList } from '@/components/TopList';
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
                <EditableText
                    text={description.value}
                    onEdit={description.open}
                    align="center"
                    size="base"
                    color={Colors.white}
                    style={{
                        marginTop: 8,
                        textShadowColor: 'rgba(0, 0, 0, 0.25)',
                        textShadowOffset: { width: 2, height: 2 },
                        textShadowRadius: 4,
                        fontWeight: '400',
                        fontStyle: 'italic',
                        lineHeight: 18,
                    }}
                />
            </View>

            <View className="flex-row gap-4 my-4">
                <View className="flex-1">
                    <TopList title="Top Tracks" items={topTracks} />
                </View>
                <View className="flex-1">
                    <TopList title="Top Artists" items={topArtists} />
                </View>
            </View>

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
