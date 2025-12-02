import { useEffect } from "react";
import { saveToken } from "@/lib/session";

export default function Redirect() {
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const token = params.get("token");

        if (token) {
            // Save the token in session storage or wherever saveToken stores it
            saveToken(token)
                .then(() => {
                    // Notify parent window if exists
                    if (window.opener) {
                        window.opener.postMessage({ token }, window.location.origin);
                        window.close(); // Close popup
                    }
                })
                .catch((err) => console.error("Failed to save token", err));
        }
    }, []);

    return null;
}
