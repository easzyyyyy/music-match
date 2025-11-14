import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import {Stack} from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useColorScheme } from '@/hooks/use-color-scheme';
import AuthProvider from "@/providers/AuthProvider";
import {SHOW_HEADERS} from "@/constants/config";

export const unstable_settings = {
    anchor: '(tabs)',
};

export default function RootLayout() {
    const colorScheme = useColorScheme();

    return (
        <AuthProvider>
            <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
                <Stack screenOptions={{ headerShown: SHOW_HEADERS }} >
                    <Stack.Screen name="(authorized)" />
                </Stack>
                <StatusBar style="auto" />
            </ThemeProvider>
        </AuthProvider>
    );
}
