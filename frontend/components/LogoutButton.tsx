import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Colors } from '@/constants/theme';

interface LogoutButtonProps {
    onPress: () => void;
    layout?: 'row' | 'column';
}

export function LogoutButton({ onPress, layout = 'row' }: LogoutButtonProps) {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={{
                flexDirection: layout,
                alignItems: 'center',
                gap: 8,
                justifyContent: layout === 'column' ? 'center' : 'flex-start',
            }}
        >
            <Svg width={23} height={23} viewBox="0 0 23 23" fill="none">
                <Path
                    d="M8.16667 21.5H3.72222C3.13285 21.5 2.56762 21.2659 2.15087 20.8491C1.73413 20.4324 1.5 19.8671 1.5 19.2778V3.72222C1.5 3.13285 1.73413 2.56762 2.15087 2.15087C2.56762 1.73413 3.13285 1.5 3.72222 1.5H8.16667M15.9444 17.0556L21.5 11.5M21.5 11.5L15.9444 5.94444M21.5 11.5H8.16667"
                    stroke={Colors.secondary}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </Svg>
            <Text
                style={{
                    color: Colors.secondary,
                    fontWeight: '600',
                    fontSize: 16,
                }}
            >
                Logout
            </Text>
        </TouchableOpacity>
    );
}
