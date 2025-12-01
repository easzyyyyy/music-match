import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { Platform } from "react-native";
import { backendUrl } from "./config";
import { saveToken } from "./session";

export type MusicService = "spotify" | "youtube" | "apple" | "soundcloud";

export async function loginWithService(service: MusicService): Promise<string | null> {
    let redirect: string;

    if (Platform.OS === "web") {
        redirect = `${window.location.origin}/redirect`;
    } else {
        redirect = Linking.createURL("profile", { scheme: "musicmatch" });
    }

    const loginUrl = `${backendUrl}/login/${service}?returnUrl=${encodeURIComponent(redirect)}`;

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
