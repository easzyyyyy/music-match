import React from 'react';
import { Text, TextStyle } from 'react-native';
import { Colors } from '@/constants/theme';
import { createTextShadow } from '@/lib/textShadow';

interface ItalicTextProps {
    children: React.ReactNode;
    style?: TextStyle;
}

export const ItalicText: React.FC<ItalicTextProps> = ({ children, style }) => (
    <Text
        style={[
            {
                fontSize: 16,
                color: Colors.white,
                textAlign: 'center',
                fontWeight: '600',
                fontStyle: 'italic',
                ...createTextShadow({
                    color: 'rgba(0, 0, 0, 0.25)',
                    offsetWidth: 1,
                    offsetHeight: 1,
                    radius: 2,
                }),
            },
            style,
        ]}
    >
        {children}
    </Text>
);
