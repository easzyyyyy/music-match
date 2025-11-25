import AsyncStorage from '@react-native-async-storage/async-storage';
import {router} from "expo-router";
import {createContext, ReactNode, useCallback, useContext, useEffect, useState} from 'react';
import * as SplashScreen from 'expo-splash-screen';

export interface ConnectedPlatforms {
    spotify: boolean;
    youtubeMusic: boolean;
    soundcloud: boolean;
    appleMusic: boolean;
}

const AuthContext = createContext<{
    signIn: (arg0: string) => void;
    signOut: () => void
    token: string | null;
    isLoading: boolean;
    connectedPlatforms: ConnectedPlatforms;
    hasAnyPlatformConnected: boolean;
}>({
    signIn: () => null,
    signOut: () => null,
    token: null,
    isLoading: true,
    connectedPlatforms: {
        spotify: false,
        youtubeMusic: false,
        soundcloud: false,
        appleMusic: false
    },
    hasAnyPlatformConnected: false
});

// Access the context as a hook
export function useAuthSession() {
    return useContext(AuthContext);
}

export default function AuthProvider  ({children}:{children: ReactNode}): ReactNode {
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [connectedPlatforms, setConnectedPlatforms] = useState<ConnectedPlatforms>({
        spotify: false,
        youtubeMusic: false,
        soundcloud: false,
        appleMusic: false
    });

    const hasAnyPlatformConnected = Object.values(connectedPlatforms).some(connected => connected);

    console.log('[AuthProvider] Rendering, isLoading:', isLoading, 'token:', token ? 'exists' : 'null');

    useEffect(() => {
        console.log('[AuthProvider] Initializing auth state...');
        (async (): Promise<void> => {
            try {
                // TODO: Remove the timer (to test loading and splash screen)
                await new Promise((resolve) => setTimeout(resolve, 1000));

                const storedToken = await AsyncStorage.getItem('@token');
                console.log('[AuthProvider] Stored token:', storedToken ? 'found' : 'not found');
                setToken(storedToken || null);

                // Load platform connections
                const platformsData = await AsyncStorage.getItem('@connectedPlatforms');
                if (platformsData) {
                    const platforms = JSON.parse(platformsData);
                    setConnectedPlatforms(platforms);
                }
            } catch (error) {
                console.error('[AuthProvider] Error loading auth state:', error);
            } finally {
                console.log('[AuthProvider] Auth initialization complete');
                setIsLoading(false);
                await SplashScreen.hideAsync();
            }
        })();
    }, []);

    const signIn = useCallback(async (newToken: string) => {
        await AsyncStorage.setItem('@token', newToken);
        setToken(newToken);
        // When signing in with Spotify, mark it as connected
        const platforms = { ...connectedPlatforms, spotify: true };
        setConnectedPlatforms(platforms);
        await AsyncStorage.setItem('@connectedPlatforms', JSON.stringify(platforms));
        // Use setTimeout to ensure router is ready
        setTimeout(() => {
            router.replace('/');
        }, 100);
    }, [connectedPlatforms]);

    const signOut = useCallback(async () => {
        await AsyncStorage.removeItem('@token');
        await AsyncStorage.removeItem('@connectedPlatforms');
        setToken(null);
        setConnectedPlatforms({
            spotify: false,
            youtubeMusic: false,
            soundcloud: false,
            appleMusic: false
        });
        router.replace('/login');
    }, []);

    return (
        <AuthContext.Provider
            value={{
                signIn,
                signOut,
                token: token,
                isLoading,
                connectedPlatforms,
                hasAnyPlatformConnected
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
