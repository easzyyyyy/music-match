import React from 'react';
import { Image, Text, TouchableOpacity } from 'react-native';

interface ServiceLoginButtonProps {
    name: string;
    icon: any;
    onPress: () => void;
    buttonBackground: string;
    buttonText: string;
}

export function ServiceLoginButton({
    name,
    icon,
    onPress,
    buttonBackground,
    buttonText,
}: ServiceLoginButtonProps) {
    return (
        <TouchableOpacity
            className="mb-2.5 mt-2.5 h-[60px] w-[90%] flex-row items-center justify-between rounded-full px-5"
            style={{ backgroundColor: buttonBackground }}
            onPress={onPress}
        >
            <Image 
                source={icon} 
                className="h-10 w-10"
                resizeMode="contain"
            />
            <Text 
                className="font-roboto text-right text-2xl font-extrabold uppercase"
                style={{ color: buttonText }}
            >
                {name}
            </Text>
        </TouchableOpacity>
    );
}
