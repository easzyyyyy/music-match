import { ServiceLoginButton } from '@/components/service-login-button';
import { BACKEND_URL } from '@/constants/config';
import { Colors } from '@/constants/theme';
import { useAuthSession } from "@/providers/AuthProvider";
import * as Linking from 'expo-linking';
import Uuid from "expo-modules-core/src/uuid";
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import { Image, View, Platform, TextInput, TouchableOpacity, Text } from 'react-native';
import { useRouter } from 'expo-router';

WebBrowser.maybeCompleteAuthSession();

interface Service {
    name: string;
    icon: any;
    onPress: () => void;
}

export default function LoginScreen() {
    const { signIn, token, hasAnyPlatformConnected } = useAuthSession();
    const router = useRouter();
    const [showTokenInput, setShowTokenInput] = useState(false);
    const [tokenInput, setTokenInput] = useState('');

    // Redirect authenticated users away from login screen
    useEffect(() => {
        if (token && hasAnyPlatformConnected) {
            router.replace('/');
        }
    }, [token, hasAnyPlatformConnected, router]);

    useEffect(() => {
        const handleDeepLink = (event: { url: string }) => {
            console.log('Deep link received:', event.url);
            const url = event.url;
            
            // Handle both musicmatch:// and http:// schemes
            let token = null;
            
            if (url.includes('musicmatch://auth')) {
                const params = Linking.parse(url).queryParams;
                token = params?.token as string;
            } else if (url.includes('/auth/callback')) {
                // Extract token from URL query params for web
                const urlObj = new URL(url);
                token = urlObj.searchParams.get('token');
            }
            
            console.log('Token extracted:', token);
            if (token) {
                WebBrowser.dismissBrowser();
                signIn(token);
            }
        };

        const subscription = Linking.addEventListener('url', handleDeepLink);

        // Check initial URL
        Linking.getInitialURL().then((url) => {
            if (url) {
                console.log('Initial URL:', url);
                handleDeepLink({ url });
            }
        });

        return () => {
            subscription.remove();
        };
    }, [signIn]);

    const login = (): void => {
        const random: string = Uuid.v4();
        signIn(random);
    }

    const spotifyLogin = async (): Promise<void> => {
        try {
            const response = await fetch(`${BACKEND_URL}/auth/spotify`, {
                headers: {
                    'ngrok-skip-browser-warning': 'true'
                }
            });
            const data = await response.json();
            
            if (Platform.OS === 'web') {
                // On web, redirect in the same window
                window.location.href = data.url;
            } else {
                // On mobile, open in browser
                const result = await WebBrowser.openBrowserAsync(data.url);
                if (result.type === 'cancel') {
                    console.log('User cancelled');
                }
            }
        } catch (error) {
            console.error('Error starting Spotify auth:', error);
        }
    }

    const services: Service[] = [
        {
            name: 'Spotify',
            icon: require('@/assets/images/login_icons/spotify.png'),
            onPress: () => spotifyLogin(),
        },
        {
            name: 'SoundCloud',
            icon: require('@/assets/images/login_icons/soundcloud.png'),
            onPress: () => login(),
        },
        {
            name: 'Apple Music',
            icon: require('@/assets/images/login_icons/apple_music.png'),
            onPress: () => login(),
        },
        {
            name: 'Youtube Music',
            icon: require('@/assets/images/login_icons/youtube_music.png'),
            onPress: () => login(),
        },
    ];

    return (
        <View className="flex-1" style={{ backgroundColor: Colors.login.background }}>
            <View className="mt-[10%] h-[40%] items-center justify-center">
                <Image
                    source={require('@/assets/images/icon.png')}
                    className="h-[70%] w-[70%]"
                    resizeMode="contain"
                />
            </View>
            <View className="flex-1 items-center justify-center px-5">
                {!showTokenInput ? (
                    <>
                        {services.map((service) => (
                            <ServiceLoginButton
                                key={service.name}
                                name={service.name}
                                icon={service.icon}
                                onPress={service.onPress}
                                buttonBackground={Colors.login.buttonBackground}
                                buttonText={Colors.login.buttonText}
                            />
                        ))}
                        <TouchableOpacity 
                            onPress={() => setShowTokenInput(true)}
                            className="mt-4"
                        >
                            <Text style={{ color: Colors.login.buttonText, fontSize: 14 }}>
                                Or paste token manually
                            </Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <View className="w-full px-4">
                        <Text style={{ color: Colors.login.buttonText, marginBottom: 10, textAlign: 'center' }}>
                            Paste your Spotify token below:
                        </Text>
                        <TextInput
                            value={tokenInput}
                            onChangeText={setTokenInput}
                            placeholder="Paste token here..."
                            placeholderTextColor="rgba(255,255,255,0.5)"
                            multiline
                            numberOfLines={4}
                            style={{
                                backgroundColor: 'rgba(255,255,255,0.2)',
                                color: 'white',
                                padding: 15,
                                borderRadius: 10,
                                marginBottom: 15,
                                textAlignVertical: 'top'
                            }}
                        />
                        <TouchableOpacity
                            onPress={() => {
                                if (tokenInput.trim()) {
                                    signIn(tokenInput.trim());
                                }
                            }}
                            style={{
                                backgroundColor: Colors.login.buttonBackground,
                                padding: 15,
                                borderRadius: 10,
                                marginBottom: 10
                            }}
                        >
                            <Text style={{ color: Colors.login.buttonText, textAlign: 'center', fontWeight: 'bold' }}>
                                Sign In with Token
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => {
                                setShowTokenInput(false);
                                setTokenInput('');
                            }}
                        >
                            <Text style={{ color: Colors.login.buttonText, textAlign: 'center', fontSize: 14 }}>
                                Back to login options
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </View>
    );
}
