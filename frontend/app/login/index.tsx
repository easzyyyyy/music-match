import React, { useEffect, useState } from "react";
import { View, Button, Text, Platform } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { saveToken } from "@/lib/session";
import { backendUrl } from "@/lib/config";

export default function LoginPage() {
  const router = useRouter();
  const [result, setResult] = useState<WebBrowser.WebBrowserAuthSessionResult | null>(null);

  // Handle login button press
  const handleLogin = async () => {
    let redirect: string;

    if (Platform.OS === "web") {
      redirect = `${window.location.origin}/redirect`;
    } else {
      redirect = Linking.createURL("profile", { scheme: "musicmatch" });
    }

    const loginUrl = `${backendUrl}/login?returnUrl=${encodeURIComponent(redirect)}`;
    const authResult = await WebBrowser.openAuthSessionAsync(loginUrl, redirect);
    setResult(authResult);
  };

  // Handle auth result
  useEffect(() => {
    if (result?.type === "success" && result.url) {
      const parsed = Linking.parse(result.url);
      let token = parsed.queryParams?.token;
      if (Array.isArray(token)) token = token[0];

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
      // Container that fills the screen and centers content both vertically and horizontally
      <View className="flex-1 justify-center items-center">
        {/* Wrapper for the button to control width */}
        <View className="w-64">
          <Button title="Log in with Spotify" onPress={handleLogin} />
        </View>
        {/* Display the result below the button if it exists */}
        {result && <Text className="mt-4 text-center text-gray-700">{JSON.stringify(result)}</Text>}
      </View>
  );
}
