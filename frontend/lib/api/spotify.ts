import axios from "axios";
import { getToken, clearToken } from "../session";

const BASE_URL = "https://api.spotify.com/v1";

// Fetch wrapper that auto-injects the token
async function request(path: string) {
    const token = await getToken();

    // No token available
    if (!token) return null;

    try {
        const res = await axios.get(`${BASE_URL}${path}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return res.data;
    } catch (err: any) {
        // If token invalid, clear it
        if (err.response?.status === 401) {
            await clearToken();
            return null;
        }
        throw err;
    }
}

// Fetch Spotify user profile
export async function fetchSpotifyUser() {
    return request("/me");
}

// Fetch user top tracks
export async function fetchSpotifyTopTracks(limit = 5) {
    return request(`/me/top/tracks?limit=${limit}`);
}

// Fetch user top artists
export async function fetchSpotifyTopArtists(limit = 5) {
    return request(`/me/top/artists?limit=${limit}`);
}
