import React, { useEffect } from "react";
import { Slot } from "expo-router";
import Navbar from "@/components/Navbar";
import { UserProvider } from "@/context/UserContext";
import { setupAuthSession } from "@/lib/auth";

export default function RootLayout() {
    useEffect(() => {
        // Initialize auth session handling
        setupAuthSession();
    }, []);

    return (
        <UserProvider>
            <Navbar />
            <Slot />
        </UserProvider>
    );
}
