import axios, { AxiosRequestConfig } from 'axios';
import { router } from 'expo-router';

import { getToken, clearToken } from '../session';
import { backendUrl } from '@/constants/config';

/**
 * Generic request adapter for backend API calls
 * Automatically injects JWT token from session and handles authentication errors.
 * If the Spotify refresh token is expired or the session is invalid, automatically redirects to /login.
 */
export async function requestBackend<T = any>(
    path: string,
    options?: AxiosRequestConfig
): Promise<T | null> {
    const token = await getToken();
    if (!token) return null;

    try {
        const res = await axios({
            method: 'GET',
            baseURL: backendUrl,
            url: path,
            headers: {
                Authorization: `Bearer ${token}`,
                'ngrok-skip-browser-warning': 'true',
                'Content-Type': 'application/json',
            },
            ...options,
        });

        console.log(res);

        // Handle Spotify refresh token expiration error from backend
        if (res.data?.code === 'SPOTIFY_REFRESH_EXPIRED') {
            await clearToken();
            router.replace('/login'); // Always use Expo Router for navigation
            return null;
        }

        return res.data;
    } catch (err: any) {
        // Handle 401 Unauthorized error (invalid/expired session)
        if (err.response?.status === 401) {
            await clearToken();
            router.replace('/login'); // Always use Expo Router for navigation
            return null;
        }
        throw err;
    }
}
