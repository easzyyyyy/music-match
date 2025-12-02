import React from "react";
import { View, TouchableOpacity, Text } from "react-native";
import { useRouter } from "expo-router";
import { loginWithSpotify } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();

  // Handle login button press for a specific music service
  const handleLogin = async () => {
    const token = await loginWithSpotify();
    if (token) router.replace("/profile"); // Redirect to profile after successful login
  };

  const services: { label: string }[] = [
    { label: "Log in with Spotify" },
    { label: "Log in with YouTube Music" },
    { label: "Log in with Apple Music" },
    { label: "Log in with SoundCloud" },
  ];

  return (
      <View className="flex-1 justify-center items-center">
        <View className="w-64">
          {services.map((svc, idx) => (
              <TouchableOpacity
                  key={idx}
                  onPress={() => handleLogin()}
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
      </View>
  );
}
