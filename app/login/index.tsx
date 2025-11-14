import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {useAuthSession} from "@/providers/AuthProvider";
import Uuid from "expo-modules-core/src/uuid";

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

    // TODO: Replace by Tailwind
    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.background,
        },
        iconContainer: {
            marginTop: '10%',
            height: '40%',
            justifyContent: 'center',
            alignItems: 'center',
        },
        mainIcon: {
            width: '70%',
            height: '70%',
            resizeMode: 'contain',
        },
        contentContainer: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 20,
        },
        title: {
            fontSize: 28,
            fontWeight: 'bold',
            color: colors.text,
            marginBottom: 30,
        },
        button: {
            width: '90%',
            height: 60,
            borderRadius: 30,
            backgroundColor: colors.buttonBackground,
            marginVertical: 10,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
        },
        buttonText: {
            color: colors.buttonText,
            fontSize: 26,
            fontFamily: 'Roboto',
            fontWeight: '800',
            textTransform: 'uppercase',
            textAlign: 'right',
        },
        icon: {
            width: 42,
            height: 42,
            resizeMode: 'contain',
        },
    });

    return (
        <View style={styles.container}>
            <View style={styles.iconContainer}>
                <Image
                    source={require('@/assets/images/icon.png')}
                    style={styles.mainIcon}
                />
            </View>
            <View style={styles.contentContainer}>
                {services.map((service) => (
                    // TODO: Create a component for the button
                    <TouchableOpacity
                        key={service.name}
                        style={styles.button}
                        onPress={service.onPress}
                    >
                        <Image source={service.icon} style={styles.icon} />
                        <Text style={styles.buttonText}>{service.name}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}
