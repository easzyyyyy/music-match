import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export async function saveToken(token: string) {
  if (Platform.OS === 'web') {
    localStorage.setItem('session_token', token);
  } else {
    await SecureStore.setItemAsync('session_token', token);
  }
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
}
