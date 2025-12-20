import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import { useUser } from '@/context/UserContext';
import { BackButton } from '@/components/BackButton';
import { ProfileImage } from '@/components/ProfileImage';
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
    const isChatPage = segments[0] === 'chat';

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
                        <ProfileImage uri={user.avatar} size={40} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Right side */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {!isProfilePage && !isChatPage && user && (
                    <TouchableOpacity onPress={() => router.push('/chat')}>
                        <Image
                            source={require('@/assets/images/icons/chat.png')}
                            style={{ width: 32, height: 32 }}
                        />
                    </TouchableOpacity>
                )}
                {isChatPage && user && (
                    <TouchableOpacity onPress={() => router.push('/profile')}>
                        <ProfileImage uri={user.avatar} size={40} />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
}
