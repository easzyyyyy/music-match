import React, { useEffect, useState } from "react";
import { View, Button, Text, Platform } from "react-native";
import { useRouter } from "expo-router";
import { loginWithService, MusicService } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [result, setResult] = useState<string | null>(null);

  // Handle login button press for a specific music service
  const handleLogin = async (service: MusicService) => {
    const token = await loginWithService(service);
    if (token) router.replace("/profile"); // Redirect to profile after successful login
    setResult(token); // Store token to display or for further use
  };

  // Web: listen for message from redirect page
  useEffect(() => {
    if (Platform.OS === "web") {
      const handler = (event: MessageEvent) => {
        if (event.data?.token) {
          setResult(event.data.token); // Store received token
          router.replace("/profile"); // Redirect to profile
        }
      };
      window.addEventListener("message", handler);
      return () => window.removeEventListener("message", handler); // Cleanup listener
    }
  }, []);

  return (
      // Container that fills the screen and centers content
      <View className="flex-1 justify-center items-center">
        {/* Button wrapper with spacing between buttons */}
        <View className="w-64 space-y-4">
          <Button title="Log in with Spotify" onPress={() => handleLogin("spotify")} />
          <Button title="Log in with YouTube Music" onPress={() => handleLogin("youtube")} />
          <Button title="Log in with Apple Music" onPress={() => handleLogin("apple")} />
          <Button title="Log in with SoundCloud" onPress={() => handleLogin("soundcloud")} />
        </View>
        {/* Display token or login result below buttons */}
        {result && <Text className="mt-4 text-center text-gray-700">{result}</Text>}
      </View>
  );
}
