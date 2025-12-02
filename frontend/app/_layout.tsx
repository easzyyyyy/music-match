import React from "react";
import { Slot } from "expo-router";
import Navbar from "@/components/Navbar";
import { UserProvider } from "@/context/UserContext";

export default function RootLayout() {
    return (
        <UserProvider>
            <Navbar />
            <Slot />
        </UserProvider>
    );
}
