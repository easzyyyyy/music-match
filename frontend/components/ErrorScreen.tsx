import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { clearToken } from '@/lib/session';
import { LogoutButton } from '@/components/LogoutButton';
import { Colors } from '@/constants/theme';

interface ErrorScreenProps {
    error: string;
    onRetry?: () => void;
}

export function ErrorScreen({ error, onRetry }: ErrorScreenProps) {
    const router = useRouter();

    const handleLogout = async () => {
        await clearToken();
        router.replace('/login');
    };
    // Determine error type and messaging
    const getErrorUI = () => {
        if (error.includes('auth') || error.includes('token')) {
            return {
                icon: '🔐',
                title: 'Session Expired',
                message: 'Please log in again to continue.',
            };
        }
        if (error.includes('network') || error.includes('fetch')) {
            return {
                icon: '📡',
                title: 'Connection Error',
                message: 'Check your internet connection and try again.',
            };
        }
        if (error.includes('spotify')) {
            return {
                icon: '🎵',
                title: 'Spotify Error',
                message: 'Unable to load your Spotify data.',
            };
        }
        return {
            icon: '⚠️',
            title: 'Oops!',
            message: 'Something went wrong. Please try again.',
        };
    };

    const ui = getErrorUI();

    return (
        <View
            style={{
                flex: 1,
            }}
        >
            <View
                style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 24,
                }}
            >
                <Text
                    style={{
                        fontSize: 48,
                        marginBottom: 16,
                    }}
                >
                    {ui.icon}
                </Text>

                <Text
                    style={{
                        fontSize: 20,
                        fontWeight: 'bold',
                        color: Colors.white,
                        marginBottom: 8,
                        textAlign: 'center',
                    }}
                >
                    {ui.title}
                </Text>

                <Text
                    style={{
                        fontSize: 14,
                        color: Colors.white,
                        marginBottom: 32,
                        textAlign: 'center',
                        opacity: 0.8,
                    }}
                >
                    {ui.message}
                </Text>

                {onRetry && (
                    <TouchableOpacity
                        onPress={onRetry}
                        style={{
                            paddingVertical: 12,
                            paddingHorizontal: 16,
                            borderRadius: 8,
                            borderWidth: 2,
                            borderColor: Colors.secondary,
                            alignItems: 'center',
                        }}
                    >
                        <Text
                            style={{
                                color: Colors.secondary,
                                fontWeight: '600',
                                fontSize: 16,
                            }}
                        >
                            Retry
                        </Text>
                    </TouchableOpacity>
                )}
            </View>

            <View
                style={{
                    paddingHorizontal: 24,
                    paddingBottom: 24,
                    alignItems: 'center',
                }}
            >
                <LogoutButton onPress={handleLogout} />
            </View>
        </View>
    );
}
