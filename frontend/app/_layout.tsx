import React from "react";
import { Slot } from "expo-router";
import Navbar from "@/components/Navbar";

export default function RootLayout() {
    return (
        <React.Fragment>
            <Navbar />
            <Slot />
        </React.Fragment>
    );
}
