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
                height: 30,
                fontSize: 16,
                color: Colors.white,
                textAlign: 'center',
                fontWeight: '600',
                fontStyle: 'italic',
                ...createTextShadow({
                    color: 'rgba(0, 0, 0, 0.25)',
                    offsetWidth: 2,
                    offsetHeight: 2,
                    radius: 4,
                }),
            },
            style,
        ]}
    >
        {children}
    </Text>
);
