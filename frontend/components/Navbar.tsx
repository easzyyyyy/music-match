import React from 'react';
import { View, TouchableOpacity, Text, Image } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import { useUser } from '@/context/UserContext';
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

    const isProfilePage = segments[0] === 'profile';

    return (
        <View
            style={{
                width: '100%',
                height: '8%',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: showBack ? 'space-between' : 'space-between',
                backgroundColor: Colors.accent,
                paddingHorizontal: 16,
            }}
        >
            {/* Left side */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {showBack && (
                    <BackButton
                        onPress={() => router.back()}
                        color={Colors.white}
                    />
                )}

                {!showBack && user && (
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
                )}
            </View>

            {/* Right side */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {!isProfilePage && user && (
                    <TouchableOpacity onPress={() => router.push('/matches')}>
                        <Image
                            source={require('@/assets/images/icons/chat.png')}
                            style={{ width: 32, height: 32 }}
                        />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
}
