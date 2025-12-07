import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { EditIcon } from '@/components/icons/EditIcon';
import { Colors } from '@/constants/theme';

interface EditableTextProps {
    text: string;
    onEdit: () => void;
    align?: 'left' | 'center';
    size?: 'small' | 'base' | 'lg';
    color?: string;
    style?: object;
}

export function EditableText({
    text,
    onEdit,
    align = 'center',
    size = 'base',
    color = Colors.primary,
    style,
}: EditableTextProps) {
    const sizeMap = {
        small: 14,
        base: 16,
        lg: 30,
    };

    return (
        <TouchableOpacity
            onPress={onEdit}
            style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
            }}
        >
            <Text
                style={{
                    fontSize: sizeMap[size],
                    fontWeight: '700',
                    color: color,
                    textAlign: align,
                    flex: 1,
                    ...style,
                }}
            >
                {text}
            </Text>
            <EditIcon size={20} color={color} />
        </TouchableOpacity>
    );
}
