import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { Platform } from "react-native";
import { backendUrl } from "@/lib/config";
import { saveToken } from "@/lib/session";

export async function loginWithSpotify(): Promise<string | null> {
    // Define the redirect URL based on platform
    const redirect = Platform.OS === "web"
        ? `${window.location.origin}/redirect`
        : Linking.createURL("profile", { scheme: "musicmatch" });

    // Construct the backend login URL
    const loginUrl = `${backendUrl}/login??ngrok-skip-browser-warning=true&returnUrl=${encodeURIComponent(redirect)}`;

    // Open the OAuth session
    const result = await WebBrowser.openAuthSessionAsync(loginUrl, redirect);

    if (result.type === "success" && result.url) {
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
