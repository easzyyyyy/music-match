import AsyncStorage from '@react-native-async-storage/async-storage';
import {router} from "expo-router";
import {createContext, ReactNode, useCallback, useContext, useEffect, useState} from 'react';

const AuthContext = createContext<{
    signIn: (arg0: string) => void;
    signOut: () => void
    token: string | null;
    isLoading: boolean
}>({
    signIn: () => null,
    signOut: () => null,
    token: null,
    isLoading: true
});

// Access the context as a hook
export function useAuthSession() {
    return useContext(AuthContext);
}

export default function AuthProvider  ({children}:{children: ReactNode}): ReactNode {
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        (async (): Promise<void> => {
            // TODO: Remove the timer (to test loading and splash screen)
            await new Promise((resolve) => setTimeout(resolve, 1000));

            const storedToken = await AsyncStorage.getItem('@token');
            setToken(storedToken || null);
            setIsLoading(false);
        })();
    }, []);

    const signIn = useCallback(async (newToken: string) => {
        await AsyncStorage.setItem('@token', newToken);
        setToken(newToken);
        router.replace('/');
    }, []);

    const signOut = useCallback(async () => {
        await AsyncStorage.removeItem('@token');
        setToken(null);
        router.replace('/login');
    }, []);

    return (
        <AuthContext.Provider
            value={{
                signIn,
                signOut,
                token: token,
                isLoading
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
