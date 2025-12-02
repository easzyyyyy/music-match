import "@/global.css";

import React, {useEffect} from "react";
import { View, Text } from "react-native";
import { getToken } from "@/lib/session";
import { router } from "expo-router";

export default function HomePage() {
    useEffect(() => {
        const load = async () => {
            const token = await getToken();

            // No token
            if (!token) {
                router.replace("/login");
                return;
            }
        }

        load();
    })

    return (
        <View className="flex-1 justify-center items-center bg-white">
            <Text className="text-2xl font-bold">Home Page</Text>
        </View>
    );
}
