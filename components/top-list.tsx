import React from 'react';
import { View, Text } from 'react-native';
import { Colors } from '@/constants/theme';

interface ListItem {
    id: number;
    label: string;
}

interface TopListProps {
    title: string;
    items: ListItem[];
}

export function TopList({ title, items }: TopListProps) {
    return (
        <View className="flex-1">
            <View
                className="rounded-t-3xl p-4 min-h-60"
                style={{
                    backgroundColor: Colors.profile.gradientStart,
                }}
            >
                <Text
                    className="text-base font-semibold text-center mb-4 drop-shadow-lg"
                    style={{ color: Colors.profile.listText }}
                >
                    {title}
                </Text>
                <View className="gap-3">
                    {items.map((item) => (
                        <View key={item.id} className="flex-row items-center gap-3">
                            <View
                                className="w-6 h-6 rounded-full"
                                style={{ backgroundColor: Colors.profile.avatar }}
                            />
                            <Text
                                className="font-medium text-sm flex-1"
                                style={{ color: Colors.profile.listText }}
                            >
                                {item.label}
                            </Text>
                        </View>
                    ))}
                </View>
            </View>
        </View>
    );
}
