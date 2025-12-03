import React from 'react';
import { View, TouchableOpacity, Text, Image } from 'react-native';
import { useRouter } from 'expo-router';

import { loginWithSpotify } from '@/lib/auth';
import { useResponsiveWidth } from '@/hooks/useResponsiveWidth';
import { Colors, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function LoginPage() {
    const router = useRouter();
    const buttonContainerWidth = useResponsiveWidth();
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    // Handle login button press for a specific music service
    const handleLogin = async () => {
        const token = await loginWithSpotify();
        if (token) router.replace('/'); // Redirect to home after successful login
    };

    const services: { label: string; logo: any }[] = [
        {
            label: 'Spotify',
            logo: require('@/assets/images/music_app_logos/spotify.png'),
        },
        {
            label: 'YouTube Music',
            logo: require('@/assets/images/music_app_logos/youtube_music.png'),
        },
        {
            label: 'Apple Music',
            logo: require('@/assets/images/music_app_logos/apple_music.png'),
        },
        {
            label: 'SoundCloud',
            logo: require('@/assets/images/music_app_logos/soundcloud.png'),
        },
    ];

    return (
        <View
            style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: colors.secondary,
            }}
        >
            {/* App Logo Container */}
            <View
                style={{
                    width: buttonContainerWidth,
                    paddingHorizontal: 20,
                    marginBottom: 30,
                }}
            >
                <Image
                    source={require('@/assets/images/music-match-logo.png')}
                    style={{
                        width: '100%',
                        height: 'auto',
                        aspectRatio: 1,
                        resizeMode: 'contain',
                    }}
                />
            </View>

            <View
                style={{
                    width: buttonContainerWidth,
                    gap: 35,
                    paddingHorizontal: 20,
                }}
            >
                {services.map((svc, idx) => (
                    <TouchableOpacity
                        key={idx}
                        onPress={() => handleLogin()}
                        style={{
                            height: 56,
                            backgroundColor: colors.primary + 'BF',
                            borderRadius: 25,
                            justifyContent: 'center',
                            alignItems: 'center',
                            flexDirection: 'row',
                            paddingHorizontal: 2,
                        }}
                    >
                        {/* Logo area (h x h) */}
                        <View
                            style={{
                                width: 56,
                                height: 56,
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                        >
                            <Image
                                source={svc.logo}
                                style={{
                                    width: 40,
                                    height: 40,
                                    resizeMode: 'contain',
                                }}
                            />
                        </View>

                        {/* Text centered in remaining space */}
                        <View
                            style={{
                                flex: 1,
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                        >
                            <Text
                                style={{
                                    color: 'white',
                                    textAlign: 'center',
                                    fontWeight: '900',
                                    fontFamily: Fonts.sans,
                                    fontSize: 30,
                                    textTransform: 'uppercase',
                                }}
                            >
                                {svc.label}
                            </Text>
                        </View>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}
