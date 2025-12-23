import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';
import { saveToken } from '@/lib/session';
import { env } from '@/config/env';

export async function loginWithSpotify(): Promise<string | null> {
    // Define the redirect URL
    const redirect = Linking.createURL('login', { scheme: 'musicmatch' });

    // Construct the backend login URL
    const loginUrl = `${
        env.EXPO_PUBLIC_API_URL
    }/api/auth/login?skip_zrok_interstitial=true&returnUrl=${encodeURIComponent(
        redirect
    )}`;

    // Open the OAuth session (works for both web and mobile)
    const result = await WebBrowser.openAuthSessionAsync(loginUrl, redirect);

    if (result.type === 'success' && result.url) {
        // Parse the redirect URL to extract the token
        const parsed = Linking.parse(result.url);
        let token = parsed.queryParams?.token;

        if (Array.isArray(token)) token = token[0];
        if (token) {
            await saveToken(token);
            return token;
        }
    }

    return null;
}

// Called in app/_layout.tsx
export function setupAuthSession() {
    if (Platform.OS === 'web') {
        // This handles the redirect from the OAuth popup
        WebBrowser.maybeCompleteAuthSession();
    }
}
