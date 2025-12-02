import axios from "axios";
import { getToken, clearToken } from "../session";
import { backendUrl } from "@/lib/config";

// Fetch wrapper that auto-injects the JWT from session
async function request(path: string) {
    const token = await getToken();
    if (!token) return null;

    try {
        const res = await axios.get(path, {
            baseURL: backendUrl,
            headers: {
                "authorization": `Bearer ${token}`,
                "ngrok-skip-browser-warning": `true`
            }
        });

        return res.data;
    } catch (err: any) {
        if (err.response?.status === 401) {
            await clearToken();
            return null;
        }
        throw err;
    }
}

// Fetch user profile from backend
export async function fetchSpotifyUser() {
    return request("/me");
}

// Fetch user top tracks from backend
export async function fetchSpotifyTopTracks(limit = 5) {
    return request(`/me/top-tracks?limit=${limit}`);
}

// Fetch user top artists from backend
export async function fetchSpotifyTopArtists(limit = 5) {
    return request(`/me/top-artists?limit=${limit}`);
}
