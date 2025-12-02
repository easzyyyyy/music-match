import { useEffect } from "react";

export default function Redirect() {
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const token = params.get("token");

        if (token) {
            // Notify parent window if exists
            if (window.opener) {
                window.opener.postMessage({ token }, window.location.origin);
                window.close(); // Close popup
            }
        }
    }, []);

    return null;
}
