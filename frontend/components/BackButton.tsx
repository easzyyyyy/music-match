import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';

interface BackButtonProps {
    onPress: () => void;
    color?: string;
    size?: number;
}

export function BackButton({
    onPress,
    color = Colors.light.text,
    size = 24,
}: BackButtonProps) {
    return (
        <TouchableOpacity
            className="w-10 h-10 justify-center items-center"
            onPress={onPress}
        >
            <Ionicons name="chevron-back" size={size} color={color} />
        </TouchableOpacity>
    );
}
