import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Loading } from '@/components/Loading';
import { UsernameDisplay } from '@/components/UsernameDisplay';
import { EditableText } from '@/components/EditableText';
import { EditableModal } from '@/components/EditableModal';
import { TopList } from '@/components/TopList';
import { LogoutButton } from '@/components/LogoutButton';
import { ErrorScreen } from '@/components/ErrorScreen';
import { useUser } from '@/context/UserContext';
import { useLogout } from '@/hooks/useLogout';
import { useEditField } from '@/hooks/useEditField';
import { Colors } from '@/constants/theme';
import { createTextShadow } from '@/lib/textShadow';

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
            <ErrorScreen
                error={error}
                onRetry={() => window.location.reload()}
                onLogout={handleLogout}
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
                    <EditableText
                        text={description.value}
                        onEdit={description.open}
                        align="center"
                        size="base"
                        color={Colors.white}
                        style={{
                            marginTop: 8,
                            fontWeight: '400',
                            fontStyle: 'italic',
                            lineHeight: 18,
                            ...createTextShadow({
                                color: 'rgba(0, 0, 0, 0.25)',
                                offsetWidth: 2,
                                offsetHeight: 2,
                                radius: 4,
                            }),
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
            </ScrollView>

            <View className="items-center pb-6 px-6">
                <LogoutButton onPress={handleLogout} />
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
        </View>
    );
}
