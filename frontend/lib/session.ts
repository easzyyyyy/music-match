import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Token change listeners
type TokenListener = (token: string | null) => void;
const listeners: TokenListener[] = [];

export function addTokenListener(listener: TokenListener) {
    listeners.push(listener);
    return () => {
        const index = listeners.indexOf(listener);
        if (index > -1) {
            listeners.splice(index, 1);
        }
    };
}

function notifyListeners(token: string | null) {
    listeners.forEach(listener => listener(token));
}

export async function saveToken(token: string) {
    console.log("Save token");

    if (Platform.OS === 'web') {
        localStorage.setItem('session_token', token);
    } else {
        await SecureStore.setItemAsync('session_token', token);
    }
    notifyListeners(token);
}

export async function getToken() {
    if (Platform.OS === 'web') {
        return localStorage.getItem('session_token');
    } else {
        return await SecureStore.getItemAsync('session_token');
    }
}

export async function clearToken() {
    if (Platform.OS === 'web') {
        localStorage.removeItem('session_token');
    } else {
        await SecureStore.deleteItemAsync('session_token');
    }
    notifyListeners(null);
}
