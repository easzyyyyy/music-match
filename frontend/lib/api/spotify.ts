import { requestBackend } from "./adapter";

// Fetch user profile from backend
export async function fetchSpotifyUser() {
    return requestBackend("/me");
}

// Fetch user top tracks from backend
export async function fetchSpotifyTopTracks(limit = 5) {
    return requestBackend(`/me/top-tracks?limit=${limit}`);
}

// Fetch user top artists from backend
export async function fetchSpotifyTopArtists(limit = 5) {
    return requestBackend(`/me/top-artists?limit=${limit}`);
}
