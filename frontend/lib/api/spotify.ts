import { requestBackend } from './adapter';

// Fetch user profile from backend
export async function fetchSpotifyUser() {
    return requestBackend('/api/me');
}
