import React from 'react';
import { View, Text, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/theme';

interface ListItem {
    id: string;
    name: string;
    image: string;
    artist?: string;
}

interface TopListProps {
    title: string;
    items: ListItem[];
}

export function TopList({ title, items }: TopListProps) {
    return (
        <View className="flex-1">
            <Text
                className="text-center font-semibold text-sm mb-4"
                style={{ color: Colors.profile.heading, textShadowColor: Colors.profile.titleShadow, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 5 }}
            >
                {title}
            </Text>
            <LinearGradient
                colors={[Colors.profile.gradientStart, Colors.profile.gradientMid, Colors.profile.gradientEnd]}
                locations={[0, 0.41827, 1]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={{ borderRadius: 20, overflow: 'hidden' }}
            >
                {items.map((item, index) => (
                    <View key={item.id} className="flex-row items-center px-3 py-2">
                        <Text className="text-white font-bold text-xs mr-2 w-4">{index + 1}</Text>
                        <Image
                            source={{ uri: item.image }}
                            className="w-8 h-8 rounded-md mr-3"
                        />
                        <View className="flex-1">
                            <Text className="text-white font-medium text-sm" numberOfLines={1}>
                                {item.name}
                            </Text>
                            {item.artist && (
                                <Text className="text-white/70 text-xs" numberOfLines={1}>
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
