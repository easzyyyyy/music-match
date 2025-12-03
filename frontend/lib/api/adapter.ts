import axios, { AxiosRequestConfig } from 'axios';
import { getToken, clearToken } from '../session';
import { backendUrl } from '@/constants/config';

/**
 * Generic request adapter for backend API calls
 * Automatically injects JWT token from session and handles authentication errors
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

        return res.data;
    } catch (err: any) {
        if (err.response?.status === 401) {
            await clearToken();
            return null;
        }
        throw err;
    }
}
