import { requestBackend } from './adapter';

// Fetch user profile from backend
export async function fetchSpotifyUser() {
    return requestBackend('/me');
}

// Fetch user top tracks from backend
export async function fetchSpotifyTopTracks() {
    return requestBackend(`/me/top-tracks`);
}

// Fetch user top artists from backend
export async function fetchSpotifyTopArtists() {
    return requestBackend(`/me/top-artists`);
}
