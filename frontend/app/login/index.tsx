import React, { useEffect, useState } from "react";
import { View, TouchableOpacity, Text, Platform } from "react-native";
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

  const services: { label: string; key: MusicService }[] = [
    { label: "Log in with Spotify", key: "spotify" },
    { label: "Log in with YouTube Music", key: "youtube" },
    { label: "Log in with Apple Music", key: "apple" },
    { label: "Log in with SoundCloud", key: "soundcloud" },
  ];

  return (
      <View className="flex-1 justify-center items-center">
        <View className="w-64">
          {services.map((svc, idx) => (
              <TouchableOpacity
                  key={svc.key}
                  onPress={() => handleLogin(svc.key)}
                  style={{
                    padding: 12,
                    backgroundColor: "#1DB954",
                    borderRadius: 8,
                    marginBottom: idx === services.length - 1 ? 0 : 12,
                  }}
              >
                <Text style={{ color: "white", textAlign: "center", fontWeight: "bold" }}>
                  {svc.label}
                </Text>
              </TouchableOpacity>
          ))}
        </View>

        {result && (
            <Text className="mt-4 text-center text-gray-700">
              {result}
            </Text>
        )}
      </View>
  );
}
