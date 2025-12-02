import { useEffect } from "react";
import { useRouter } from "expo-router";

export default function NotFound() {
    const router = useRouter();

    useEffect(() => {
        // Redirect to home immediately
        router.replace("/");
    }, []);

    return null;
}
