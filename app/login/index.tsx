import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { Image, View } from 'react-native';
import {useAuthSession} from "@/providers/AuthProvider";
import Uuid from "expo-modules-core/src/uuid";
import { ServiceLoginButton } from '@/components/service-login-button';

interface Service {
    name: string;
    icon: any;
    onPress: () => void;
}

export default function LoginScreen() {
    const theme = useColorScheme() ?? 'light';
    const colors = theme === 'light' ? Colors.light : Colors.dark;

    const {signIn} = useAuthSession();
    const login = ():void => {
        const random: string = Uuid.v4();
        signIn(random);
    }

    const services: Service[] = [
        {
            name: 'Spotify',
            icon: require('@/assets/images/login_icons/spotify.png'),
            onPress: () => login(),
        },
        {
            name: 'SoundCloud',
            icon: require('@/assets/images/login_icons/soundcloud.png'),
            onPress: () => login(),
        },
        {
            name: 'Apple Music',
            icon: require('@/assets/images/login_icons/apple_music.png'),
            onPress: () => login(),
        },
        {
            name: 'Youtube Music',
            icon: require('@/assets/images/login_icons/youtube_music.png'),
            onPress: () => login(),
        },
    ];



    return (
        <View className="flex-1" style={{ backgroundColor: colors.background }}>
            <View className="mt-[10%] h-[40%] items-center justify-center">
                <Image
                    source={require('@/assets/images/icon.png')}
                    className="h-[70%] w-[70%]"
                    resizeMode="contain"
                />
            </View>
            <View className="flex-1 items-center justify-center px-5">
                {services.map((service) => (
                    <ServiceLoginButton
                        key={service.name}
                        name={service.name}
                        icon={service.icon}
                        onPress={service.onPress}
                        buttonBackground={colors.buttonBackground}
                        buttonText={colors.buttonText}
                    />
                ))}
            </View>
        </View>
    );
}
