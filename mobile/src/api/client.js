import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const TOKEN_STORAGE_KEY = 'fruico_jwt_token';
export const USER_STORAGE_KEY = 'fruico_user';
export const API_URL_STORAGE_KEY = 'fruico_custom_api_url';

/**
 * Determine the default backend API URL for the current device/emulator.
 * - Expo Go on physical device: uses Metro hostUri LAN IP (e.g. 10.11.128.28:5000/api)
 * - Android Emulator: maps localhost -> 10.0.2.2:5000/api
 * - iOS Simulator / Web: localhost:5000/api
 */
export function getDefaultApiBaseUrl() {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/+$/, '');
  }

  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    '';

  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:5000/api`;
    }
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }

  return 'http://localhost:5000/api';
}

let activeBaseUrl = getDefaultApiBaseUrl();

export function getActiveApiBaseUrl() {
  return activeBaseUrl;
}

export async function initializeApiBaseUrl() {
  try {
    const saved = await AsyncStorage.getItem(API_URL_STORAGE_KEY);
    if (saved && saved.trim()) {
      activeBaseUrl = saved.trim().replace(/\/+$/, '');
    } else {
      activeBaseUrl = getDefaultApiBaseUrl();
    }
  } catch {
    activeBaseUrl = getDefaultApiBaseUrl();
  }
  apiClient.defaults.baseURL = activeBaseUrl;
  return activeBaseUrl;
}

export async function setCustomApiBaseUrl(url) {
  const cleaned = url ? url.trim().replace(/\/+$/, '') : '';
  if (cleaned) {
    await AsyncStorage.setItem(API_URL_STORAGE_KEY, cleaned);
    activeBaseUrl = cleaned;
  } else {
    await AsyncStorage.removeItem(API_URL_STORAGE_KEY);
    activeBaseUrl = getDefaultApiBaseUrl();
  }
  apiClient.defaults.baseURL = activeBaseUrl;
  return activeBaseUrl;
}

export const apiClient = axios.create({
  baseURL: activeBaseUrl,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT Bearer token automatically on every outgoing request
apiClient.interceptors.request.use(
  async (config) => {
    config.baseURL = activeBaseUrl;
    try {
      const token = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Ignore storage read failure
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Normalize API & network errors for clean mobile UI feedback
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      let message = data?.message || `Erreur serveur (HTTP ${status}).`;

      if (status === 429) {
        message =
          'Trop de tentatives. Limite de sécurité atteinte (Rate Limiting). Réessayez dans 15 minutes.';
      } else if (status === 401 && !data?.message) {
        message = 'Session expirée ou non autorisée. Veuillez vous reconnecter.';
      }

      const normalized = new Error(message);
      normalized.status = status;
      normalized.data = data;
      normalized.isNetworkError = false;
      return Promise.reject(normalized);
    }

    if (error.code === 'ECONNABORTED') {
      const timeoutErr = new Error(
        `Délai d'attente dépassé. Vérifiez que le serveur backend tourne sur ${activeBaseUrl}.`
      );
      timeoutErr.isNetworkError = true;
      return Promise.reject(timeoutErr);
    }

    const networkErr = new Error(
      `Impossible de joindre le serveur API (${activeBaseUrl}). Vérifiez que le backend Node.js/Express est démarré.`
    );
    networkErr.isNetworkError = true;
    return Promise.reject(networkErr);
  }
);
