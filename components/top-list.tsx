import React from 'react';
import { View, Text, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/theme';

interface ListItem {
    id: number;
    label: string;
    image: string;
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
                {items.map((item) => (
                    <View key={item.id} className="flex-row items-center px-3 py-2">
                        <Image
                            source={{ uri: item.image }}
                            className="w-6 h-6 rounded-full mr-3"
                        />
                        <Text className="text-white font-medium text-base">{item.label}</Text>
                    </View>
                ))}
            </LinearGradient>
        </View>
    );
}
