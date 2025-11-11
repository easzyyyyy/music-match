import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Service {
    name: string;
    icon: any;
    onPress: () => void;
}

const services: Service[] = [
    {
        name: 'Spotify',
        icon: require('@/assets/images/login_icons/spotify.png'),
        onPress: () => console.log('Login with Spotify'),
    },
    {
        name: 'SoundCloud',
        icon: require('@/assets/images/login_icons/soundcloud.png'),
        onPress: () => console.log('Login with SoundCloud'),
    },
    {
        name: 'Apple Music',
        icon: require('@/assets/images/login_icons/apple_music.png'),
        onPress: () => console.log('Login with Apple Music'),
    },
    {
        name: 'Youtube Music',
        icon: require('@/assets/images/login_icons/youtube_music.png'),
        onPress: () => console.log('Login with Youtube Music'),
    },
];

export default function LoginScreen() {
    const theme = useColorScheme() ?? 'light';
    const colors = theme === 'light' ? Colors.light : Colors.dark;

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.background,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 20,
        },
        mainIcon: {
            width: '100%',
            height: 150,
            marginBottom: 100,
            resizeMode: 'contain',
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
            <Image
                source={require('@/assets/images/icon.png')}
                style={styles.mainIcon}
            />
            {services.map((service) => (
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
    );
}
