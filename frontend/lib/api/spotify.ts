import { requestBackend } from '@/lib/api/adapter';

// Fetch user profile from backend
export async function fetchSpotifyUser() {
    return requestBackend('/api/me');
}
