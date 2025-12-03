import React from 'react';
import { View, TouchableOpacity, Text, Image } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import { useUser } from '@/context/UserContext';
import { useLogout } from '@/hooks/useLogout';
import { BackButton } from './BackButton';
import { Colors } from '@/constants/theme';

/* Utility: detect if we are on root */
function isRoot(segments: string[]) {
    return segments.length === 0 || segments[0] === '';
}

export default function Navbar() {
    const router = useRouter();
    const segments = useSegments();
    const showBack = !isRoot(segments);
    const { user } = useUser();
    const handleLogout = useLogout(true);

    return (
        <View
            style={{
                width: '100%',
                height: '8%',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: Colors.accent,
            }}
        >
            {/* Back Button */}
            {showBack && (
                <BackButton
                    onPress={() => router.back()}
                    color={Colors.white}
                />
            )}

            {/* Message Button */}
            {user && (
                <TouchableOpacity onPress={() => router.push('/matches')}>
                    <Text className="text-2xl">💬</Text>
                </TouchableOpacity>
            )}

            {/* Logout Button / Profile Avatar */}
            {user ? (
                <TouchableOpacity onPress={() => router.push('/profile')}>
                    {user.avatar ? (
                        <Image
                            source={{ uri: user.avatar }}
                            style={{
                                width: 40,
                                height: 40,
                                borderRadius: 20,
                            }}
                        />
                    ) : (
                        <View
                            style={{
                                width: 40,
                                height: 40,
                                borderRadius: 20,
                                backgroundColor: Colors.avatar,
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                        >
                            <Text style={{ fontSize: 20 }}>👤</Text>
                        </View>
                    )}
                </TouchableOpacity>
            ) : (
                <TouchableOpacity onPress={handleLogout}>
                    <Text className="text-xl">🚪</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}
