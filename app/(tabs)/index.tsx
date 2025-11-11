import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';

export default function HomeScreen() {
    return (
        <ParallaxScrollView
            headerBackgroundColor={{ light: '#FFD6E0', dark: '#1A1A1A' }}
            headerImage={
                <Image
                    source={require('@/assets/images/partial-react-logo.png')}
                    style={styles.reactLogo}
                />
            }>
            <ThemedView style={styles.titleContainer}>
                <ThemedText type="title">Bienvenue sur MusicMatch 🎵</ThemedText>
            </ThemedView>

            <ThemedView style={styles.stepContainer}>
                <ThemedText type="subtitle">
                    Découvre des personnes qui partagent tes goûts musicaux !
                </ThemedText>
                <ThemedText>
                    Commence par créer ton profil musical et explore les playlists d’autres
                    utilisateurs. Plus tu écoutes, plus les connexions deviennent précises.
                </ThemedText>
            </ThemedView>

            <ThemedView style={styles.stepContainer}>
                <Link href="/explore">
                    <Link.Trigger>
                        <ThemedText type="subtitle">Explorer les utilisateurs 🎧</ThemedText>
                    </Link.Trigger>
                    <Link.Preview />
                </Link>
                <ThemedText>
                    Trouve des correspondances basées sur tes artistes, genres et chansons
                    préférées.
                </ThemedText>
            </ThemedView>
        </ParallaxScrollView>
    );
}

const styles = StyleSheet.create({
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 20,
        marginBottom: 16,
    },
    stepContainer: {
        gap: 10,
        marginBottom: 20,
    },
    reactLogo: {
        height: 180,
        width: 280,
        bottom: 0,
        left: 0,
        position: 'absolute',
        opacity: 0.3,
    },
});
