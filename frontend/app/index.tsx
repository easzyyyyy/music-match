import React from "react";
import { View, Text } from "react-native";

import "@/global.css";

export default function HomePage() {
  return (
      <View className="flex-1 justify-center items-center bg-white">
        <Text className="text-2xl font-bold">Home Page</Text>
      </View>
  );
}
