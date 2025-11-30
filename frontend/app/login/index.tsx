import React, { useEffect, useState } from "react";
import { View, Button, StyleSheet, Text, Platform } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { saveToken } from "@/lib/session";
import { backendUrl } from '@/lib/config';

export default function LoginPage() {
  const router = useRouter();
  const [result, setResult] = useState<WebBrowser.WebBrowserAuthSessionResult | null>(null);

  // Handle login button press
  const handleLogin = async () => {
    let redirect: string;

    // Determine redirect URL depending on platform
    if (Platform.OS === "web") {
      redirect = `${window.location.origin}/redirect`; // web page to capture token
    } else {
      redirect = Linking.createURL("profile", { scheme: "musicmatch" }); // mobile deep link
    }

    // Construct backend login URL with returnUrl parameter
    const loginUrl = `${backendUrl}/login?returnUrl=${encodeURIComponent(redirect)}`;

    // Open auth session in browser or in-app
    const authResult = await WebBrowser.openAuthSessionAsync(loginUrl, redirect);
    setResult(authResult);
  };

  // Effect to handle auth result after session completes
  useEffect(() => {
    if (result?.type === "success" && result.url) {
      const parsed = Linking.parse(result.url);
      let token = parsed.queryParams?.token;

      // Ensure token is a string if it's an array
      if (Array.isArray(token)) token = token[0];

      // Save token and navigate to profile page
      if (token) {
        saveToken(token).then(() => router.replace("/profile"));
      }
    }
  }, [result]);

  // Web: listen for message from redirect page
  useEffect(() => {
    if (Platform.OS === "web") {
      const handler = (event: MessageEvent) => {
        if (event.data?.token) {
          saveToken(event.data.token).then(() => router.replace("/profile"));
        }
      };
      window.addEventListener("message", handler);
      return () => window.removeEventListener("message", handler);
    }
  }, []);

  return (
    <View style={styles.container}>
      <Button title="Log in with Spotify" onPress={handleLogin} />
      {result && <Text>{JSON.stringify(result)}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
});
