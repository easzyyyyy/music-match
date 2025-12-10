import React from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { Loading } from '@/components/Loading';
import { UsernameDisplay } from '@/components/UsernameDisplay';
import { EditableModal } from '@/components/EditableModal';
import { TopList } from '@/components/TopList';
import { LogoutButton } from '@/components/LogoutButton';
import { ErrorScreen } from '@/components/ErrorScreen';
import { ItalicText } from '@/components/ItalicText';
import { EditIcon } from '@/components/icons/EditIcon';
import { useUser } from '@/context/UserContext';
import { useLogout } from '@/hooks/useLogout';
import { useEditField } from '@/hooks/useEditField';
import { updateUserDescription } from '@/lib/matchesService';
import { Colors } from '@/constants/theme';

export default function ProfilePage() {
    const { user, topTracks, topArtists, loading, error, updateUserContext } =
        useUser();
    const handleLogout = useLogout(false);
    const description = useEditField(
        user?.description ||
            'Discover your musical soulmate! Swipe through profiles, find your perfect harmony, and connect with people who share your passion for music.',
        undefined,
        async (newDescription: string) => {
            try {
                await updateUserDescription(newDescription);
                updateUserContext({ description: newDescription });
            } catch (err) {
                console.error('Failed to save description:', err);
                throw err; // Re-throw to let the hook handle the error
            }
        }
    );

    // Loading screen
    if (loading) {
        return <Loading />;
    }

    // Error state
    if (error) {
        return (
            <ErrorScreen
                error={error}
                onRetry={() => window.location.reload()}
            />
        );
    }

    // Data loaded
    return (
        <View className="flex-1">
            <ScrollView className="flex-1 p-6">
                <View className="items-center mb-6">
                    <UsernameDisplay username={user?.username} />

                    {/* Editable User Description */}
                    <TouchableOpacity
                        onPress={description.open}
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 8,
                        }}
                    >
                        <ItalicText>{description.value}</ItalicText>
                        <EditIcon size={20} color={Colors.primary} />
                    </TouchableOpacity>
                </View>

                <View className="flex-row gap-4 my-4">
                    <View className="flex-1">
                        <TopList title="Top Tracks" items={topTracks} />
                    </View>
                    <View className="flex-1">
                        <TopList title="Top Artists" items={topArtists} />
                    </View>
                </View>
            </ScrollView>

            <View className="items-center pb-6 px-6">
                <LogoutButton onPress={handleLogout} />
            </View>

            {/* Edit Description Modal */}
            <EditableModal
                visible={description.isModalVisible}
                title="Edit Description"
                value={description.editValue}
                onChange={description.setEditValue}
                onClose={description.close}
                onSave={description.save}
                placeholder="Enter your description..."
                multiline
                maxLength={200}
            />
        </View>
    );
}
