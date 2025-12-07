import React from 'react';
import { View, Text, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/theme';
import { createTextShadow } from '@/lib/textShadow';

export interface TopItem {
    id: string;
    name: string;
    image: string;
    artist?: string;
}

interface TopListProps {
    title: string;
    items: TopItem[];
}

export function TopList({ title, items }: TopListProps) {
    return (
        <View style={{ flex: 1 }}>
            <Text
                style={{
                    textAlign: 'center',
                    fontWeight: 'bold',
                    fontSize: 16,
                    marginBottom: 10,
                    color: Colors.white,
                    ...createTextShadow({
                        color: Colors.primary,
                        offsetWidth: 0,
                        offsetHeight: 0,
                        radius: 2,
                    }),
                }}
            >
                {title}
            </Text>
            <LinearGradient
                colors={[
                    'rgba(205, 44, 88, 0.5)',
                    'rgba(224, 107, 128, 0.35)',
                    'rgba(255, 230, 212, 0)',
                ]}
                locations={[0, 0.41827, 1]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={{
                    borderRadius: 20,
                    overflow: 'hidden',
                    paddingVertical: 8,
                }}
            >
                {items.map((item, index) => (
                    <View
                        key={item.id}
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            paddingHorizontal: 12,
                            paddingVertical: 5,
                        }}
                    >
                        <Image
                            source={{ uri: item.image }}
                            style={{
                                width: 32,
                                height: 32,
                                borderRadius: 16,
                                marginRight: 8,
                            }}
                        />
                        <View style={{ flex: 1 }}>
                            <Text
                                style={{
                                    fontWeight: '500',
                                    fontSize: 14,
                                    color: Colors.white,
                                }}
                                numberOfLines={1}
                            >
                                {item.name}
                            </Text>
                            {item.artist && (
                                <Text
                                    style={{
                                        fontSize: 12,
                                        color: Colors.white,
                                        opacity: 0.7,
                                    }}
                                    numberOfLines={1}
                                >
                                    {item.artist}
                                </Text>
                            )}
                        </View>
                    </View>
                ))}
            </LinearGradient>
        </View>
    );
}
